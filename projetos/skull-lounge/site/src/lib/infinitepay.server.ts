/**
 * Checkout integrado da InfinitePay.
 * Docs: https://www.infinitepay.io/checkout-documentacao
 *
 * - O link de pagamento é criado no servidor com a InfiniteTag (handle) da conta.
 * - O webhook da InfinitePay não é assinado. Por isso todo aviso de pagamento (webhook ou retorno do
 *   comprador) só libera o ingresso depois de confirmado em /payment_check.
 */

const PRIMARY_BASE = "https://api.checkout.infinitepay.io";
const LEGACY_BASE = "https://api.infinitepay.io/invoices/public/checkout";

function bases() {
  const configured = process.env["INFINITEPAY_API_BASE"]?.replace(/\/+$/, "");
  return configured ? [configured] : [PRIMARY_BASE, LEGACY_BASE];
}

export function normalizeHandle(raw: string | null | undefined) {
  return (raw ?? "").trim().replace(/^\$/, "").toLowerCase();
}

export function resolveHandle(fromDatabase: string | null | undefined) {
  const handle =
    normalizeHandle(fromDatabase) || normalizeHandle(process.env["INFINITEPAY_HANDLE"]);
  if (!handle) {
    throw new Error(
      "O checkout ainda não está configurado: informe a InfiniteTag da InfinitePay no painel.",
    );
  }
  return handle;
}

async function post(path: string, body: unknown) {
  const apiKey = process.env["INFINITEPAY_API_KEY"];
  let lastError: unknown;
  for (const base of bases()) {
    try {
      const response = await fetch(`${base}${path}`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          accept: "application/json",
          ...(apiKey ? { "X-Api-Key": apiKey } : {}),
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(15_000),
      });
      const text = await response.text();
      let json: Record<string, unknown> | null = null;
      try {
        const parsed: unknown = text ? JSON.parse(text) : null;
        json = parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : null;
      } catch {
        json = null;
      }
      const code = typeof json?.["error"] === "string" ? json["error"] : null;
      // 404 sem código de erro da InfinitePay = caminho inexistente neste host: tenta o alternativo.
      // (A InfinitePay também usa 404 para erros reais, como external_checkout_not_enabled.)
      if (response.status === 404 && !code && bases().length > 1) {
        lastError = new Error(`404 em ${base}${path}`);
        continue;
      }
      if (!response.ok) {
        console.error("InfinitePay respondeu com erro", {
          path,
          status: response.status,
          body: text.slice(0, 300),
        });
        const message =
          typeof json?.["message"] === "string" ? json["message"] : `HTTP ${response.status}`;
        throw new InfinitePayError(message, response.status, code);
      }
      return json as Record<string, unknown>;
    } catch (error) {
      if (error instanceof InfinitePayError) throw error;
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Falha ao falar com a InfinitePay.");
}

export class InfinitePayError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string | null = null,
  ) {
    super(message);
  }
}

export type CheckoutLinkInput = {
  handle: string;
  orderNsu: string;
  items: { description: string; quantity: number; priceCents: number }[];
  redirectUrl: string;
  webhookUrl: string;
  /** Até quando o link aceita pagamento (o pedido é cancelado depois). */
  validUntil?: Date;
  customer?: { name?: string; email?: string; phone?: string | null };
};

function toE164(phone: string | null | undefined) {
  const digits = (phone ?? "").replace(/\D/g, "");
  if (digits.length === 10 || digits.length === 11) return `+55${digits}`;
  if (digits.length >= 12 && digits.startsWith("55")) return `+${digits}`;
  return undefined;
}

function pickUrl(json: Record<string, unknown>): string | undefined {
  const candidates = [json["url"], json["link"], json["checkout_url"], json["payment_url"]];
  const data = json["data"];
  if (data && typeof data === "object") {
    const d = data as Record<string, unknown>;
    candidates.push(d["url"], d["link"], d["checkout_url"]);
  }
  return candidates.find(
    (value): value is string => typeof value === "string" && /^https:\/\//.test(value),
  );
}

export async function createCheckoutLink(input: CheckoutLinkInput) {
  const phone = toE164(input.customer?.phone);
  const body = {
    handle: input.handle,
    order_nsu: input.orderNsu,
    redirect_url: input.redirectUrl,
    webhook_url: input.webhookUrl,
    items: input.items.map((item) => ({
      quantity: item.quantity,
      price: item.priceCents,
      description: item.description.slice(0, 120),
    })),
    customer: {
      ...(input.customer?.name ? { name: input.customer.name } : {}),
      ...(input.customer?.email ? { email: input.customer.email } : {}),
      ...(phone ? { phone_number: phone } : {}),
    },
  };
  let json: Record<string, unknown>;
  if (process.env["INFINITEPAY_API_KEY"]) {
    // Ingresso não tem entrega: pede para a InfinitePay não exigir endereço. Esta opção só vale
    // com a chave da API; se a InfinitePay recusar, cria o link sem ela para não travar a compra.
    try {
      json = await post("/links", {
        ...body,
        options: {
          require_delivery_address: false,
          ...(input.validUntil ? { valid_until: input.validUntil.toISOString() } : {}),
        },
      });
    } catch (error) {
      if (!(error instanceof InfinitePayError) || error.status >= 500) throw error;
      console.error("InfinitePay recusou options; criando link sem elas", {
        status: error.status,
        code: error.code,
      });
      json = await post("/links", body);
    }
  } else {
    json = await post("/links", body);
  }
  const url = pickUrl(json);
  if (!url) {
    console.error("InfinitePay não retornou URL do checkout", { keys: Object.keys(json ?? {}) });
    throw new Error("A InfinitePay não retornou o link de pagamento.");
  }
  return url;
}

export type ReceiptInfo = {
  amountCents: number;
  merchantName: string;
  origin: string;
  captureMethod: string | null;
  createdAt: string;
};

const NSU_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Lê o comprovante público da InfinitePay (recibo.infinitepay.io/<nsu>). Ele só existe para
 * transações aprovadas e traz valor, conta recebedora, origem e data. Usado como segunda
 * conferência porque o /payment_check às vezes responde paid:false para Pix já aprovado.
 */
export async function fetchReceipt(transactionNsu: string): Promise<ReceiptInfo | null> {
  if (!NSU_RE.test(transactionNsu)) return null;
  const response = await fetch(`https://recibo.infinitepay.io/${transactionNsu}`, {
    headers: { accept: "text/html" },
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) return null;
  const html = (await response.text()).replace(/\\"/g, '"');
  // Os dados da transação vêm num JSON embutido; pega o objeto que contém este NSU.
  const at = html.indexOf(`"nsu":"${transactionNsu}"`);
  if (at < 0) return null;
  const chunk = html.slice(Math.max(0, at - 1500), at + 1500);
  const field = (name: string) => chunk.match(new RegExp(`"${name}":"([^"]{0,200})"`))?.[1] ?? null;
  const amount = Number(field("amount"));
  const merchantName = field("merchant_name");
  const createdAt = field("created_at");
  if (!Number.isFinite(amount) || amount <= 0 || !merchantName || !createdAt) return null;
  return {
    amountCents: Math.round(amount * 100),
    merchantName,
    origin: field("origin") ?? "",
    captureMethod: field("capture_method"),
    createdAt,
  };
}

export type PaymentCheck = {
  paid: boolean;
  amountCents: number | null;
  paidAmountCents: number | null;
  captureMethod: string | null;
  raw: string;
};

export async function checkPayment(input: {
  handle: string;
  orderNsu: string;
  transactionNsu: string;
  slug: string;
}): Promise<PaymentCheck> {
  const json = await post("/payment_check", {
    handle: input.handle,
    order_nsu: input.orderNsu,
    transaction_nsu: input.transactionNsu,
    slug: input.slug,
  });
  const num = (value: unknown) =>
    typeof value === "number" && Number.isFinite(value) ? value : null;
  return {
    paid: json["success"] === true && json["paid"] === true,
    amountCents: num(json["amount"]),
    paidAmountCents: num(json["paid_amount"]),
    captureMethod: typeof json["capture_method"] === "string" ? json["capture_method"] : null,
    /** Resposta crua (curta) para diagnóstico no pedido. */
    raw: JSON.stringify(json ?? {}).slice(0, 400),
  };
}
