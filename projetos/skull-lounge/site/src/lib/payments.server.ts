import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import { getRequest } from "@tanstack/react-start/server";
import { getDatabase } from "./database.server";
import { isUniqueViolation } from "./db-errors";
import { checkPayment, fetchReceipt, resolveHandle } from "./infinitepay.server";
import { eventSettings, orders } from "../../drizzle/schema";

/** URL pública do site: SITE_URL quando configurada, senão a origem da requisição atual. */
export function siteOrigin() {
  const configured = process.env["SITE_URL"]?.trim().replace(/\/+$/, "");
  if (configured) return configured;
  const url = new URL(getRequest().url);
  const forwardedHost = getRequest().headers.get("x-forwarded-host");
  const proto = getRequest().headers.get("x-forwarded-proto") ?? url.protocol.replace(":", "");
  return `${proto}://${forwardedHost ?? url.host}`;
}

/** Minutos que o link de pagamento fica válido na InfinitePay. */
export const PAYMENT_WINDOW_MINUTES = 30;
/** Depois disto, pedido sem nenhum sinal de pagamento é apagado (folga sobre o link vencido). */
export const ABANDON_AFTER_MINUTES = 45;

/**
 * Cancela (apaga) pedidos que nunca foram pagos: pendentes, sem nenhum retorno da InfinitePay e
 * mais velhos que ABANDON_AFTER_MINUTES. Pedidos pagos, com QR Code, nunca são tocados aqui.
 */
export async function purgeAbandonedOrders() {
  await getDatabase()
    .delete(orders)
    .where(
      and(
        eq(orders.status, "pending"),
        isNull(orders.paymentSlug),
        isNull(orders.externalPaymentId),
        sql`${orders.createdAt} < now() - make_interval(mins => ${ABANDON_AFTER_MINUTES})`,
      ),
    );
}

export async function getInfinitePayHandle() {
  const [row] = await getDatabase()
    .select({ handle: eventSettings.infinitepayHandle })
    .from(eventSettings)
    .where(eq(eventSettings.id, 1))
    .limit(1);
  return resolveHandle(row?.handle);
}

export type ConfirmResult = "paid" | "already_paid" | "not_paid" | "not_found" | "amount_mismatch";

/**
 * Confirma um pagamento na InfinitePay e libera o pedido. Usado pelo webhook e pelo retorno do
 * comprador. Nunca confia nos dados recebidos: consulta /payment_check antes de mudar o status.
 */
const normalizeName = (value: string) =>
  value.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim().toUpperCase();

export async function confirmInfinitePayOrder(input: {
  orderId: string;
  slug: string;
  transactionNsu: string;
  receiptUrl?: string | null | undefined;
  /** order_nsu que a InfinitePay devolve no retorno, quando diferente do id do pedido. */
  redirectOrderNsu?: string | null | undefined;
}): Promise<ConfirmResult> {
  const database = getDatabase();
  const [order] = await database
    .select({
      id: orders.id,
      status: orders.status,
      amountCents: orders.amountCents,
      createdAt: orders.createdAt,
    })
    .from(orders)
    .where(eq(orders.id, input.orderId))
    .limit(1);
  if (!order) return "not_found";
  if (order.status === "paid") return "already_paid";

  // Guarda os dados do pagamento logo de cara: se a confirmação falhar agora, o painel consegue
  // verificar de novo depois, e fica o registro do que a InfinitePay respondeu.
  try {
    await database
      .update(orders)
      .set({
        paymentSlug: input.slug,
        externalPaymentId: input.transactionNsu,
        ...(input.receiptUrl ? { receiptUrl: input.receiptUrl } : {}),
      })
      .where(and(eq(orders.id, order.id), inArray(orders.status, ["pending", "cancelled"])));
  } catch (error) {
    // Índice único: a mesma transação não pode liberar dois pedidos.
    if (isUniqueViolation(error)) {
      await logCheck(order.id, "transação já usada em outro pedido");
      return "not_paid";
    }
    throw error;
  }

  const handle = await getInfinitePayHandle();
  const orderNsus = [order.id, input.redirectOrderNsu].filter(
    (value, index, all): value is string => Boolean(value) && all.indexOf(value) === index,
  );
  let check: Awaited<ReturnType<typeof checkPayment>> | undefined;
  for (const orderNsu of orderNsus) {
    try {
      check = await checkPayment({
        handle,
        orderNsu,
        transactionNsu: input.transactionNsu,
        slug: input.slug,
      });
    } catch (error) {
      await logCheck(order.id, `erro: ${error instanceof Error ? error.message : String(error)}`);
    }
    if (check?.paid) break;
  }

  if (!check?.paid) {
    // Segunda conferência: o comprovante público da transação.
    const receipt = await fetchReceipt(input.transactionNsu).catch(() => null);
    const expectedMerchant = process.env["INFINITEPAY_MERCHANT_NAME"];
    const problems = !receipt
      ? ["sem comprovante"]
      : [
          receipt.amountCents < order.amountCents ? `valor ${receipt.amountCents}` : "",
          !expectedMerchant
            ? "INFINITEPAY_MERCHANT_NAME não configurado"
            : normalizeName(receipt.merchantName) !== normalizeName(expectedMerchant)
              ? "conta recebedora diferente"
              : "",
          receipt.origin !== "external_checkout" ? `origem ${receipt.origin}` : "",
          new Date(receipt.createdAt).getTime() < new Date(order.createdAt).getTime() - 60_000
            ? "pagamento anterior ao pedido"
            : "",
        ].filter(Boolean);
    await logCheck(
      order.id,
      `payment_check ${check?.raw ?? "sem resposta"}; comprovante: ${problems.length ? problems.join(", ") : "ok"}`,
    );
    if (!receipt || problems.length) return "not_paid";
    return markPaid(order.id, input, receipt.amountCents, receipt.captureMethod);
  }

  // A InfinitePay informa valores em centavos; se vier em reais (ex.: 15), converte.
  const toCents = (value: number | null) =>
    value === null ? null : value * 100 === order.amountCents ? value * 100 : value;
  const amountCents = toCents(check.amountCents);
  // paid_amount pode ser maior que o valor (juros de parcelamento repassados), nunca menor.
  const paidAmount = toCents(check.paidAmountCents) ?? amountCents ?? 0;
  if (
    (amountCents !== null && amountCents !== order.amountCents) ||
    paidAmount < order.amountCents
  ) {
    console.error("Valor confirmado pela InfinitePay não confere com o pedido", {
      orderId: order.id,
      expected: order.amountCents,
      amount: check.amountCents,
      paid: check.paidAmountCents,
    });
    return "amount_mismatch";
  }

  return markPaid(order.id, input, paidAmount, check.captureMethod);
}

async function markPaid(
  orderId: string,
  input: { slug: string; transactionNsu: string; receiptUrl?: string | null | undefined },
  paidAmount: number,
  captureMethod: string | null,
): Promise<ConfirmResult> {
  const [updated] = await getDatabase()
    .update(orders)
    .set({
      status: "paid",
      externalPaymentId: input.transactionNsu,
      paymentSlug: input.slug,
      captureMethod,
      receiptUrl: input.receiptUrl ?? `https://recibo.infinitepay.io/${input.transactionNsu}`,
      paidAmountCents: paidAmount,
      paidAt: new Date().toISOString(),
    })
    .where(and(eq(orders.id, orderId), inArray(orders.status, ["pending", "cancelled"])))
    .returning({ id: orders.id });
  return updated ? "paid" : "already_paid";
}

async function logCheck(orderId: string, text: string) {
  await getDatabase()
    .update(orders)
    .set({ notes: `InfinitePay ${new Date().toISOString()}: ${text}`.slice(0, 500) })
    .where(eq(orders.id, orderId));
}

/** Painel: verifica de novo um pedido que já tem slug e NSU guardados. */
export async function recheckStoredPayment(
  orderId: string,
): Promise<ConfirmResult | "missing_data"> {
  const [order] = await getDatabase()
    .select({ slug: orders.paymentSlug, nsu: orders.externalPaymentId, receipt: orders.receiptUrl })
    .from(orders)
    .where(eq(orders.id, orderId))
    .limit(1);
  if (!order) return "not_found";
  if (!order.slug || !order.nsu) return "missing_data";
  return confirmInfinitePayOrder({
    orderId,
    slug: order.slug,
    transactionNsu: order.nsu,
    receiptUrl: order.receipt,
  });
}
