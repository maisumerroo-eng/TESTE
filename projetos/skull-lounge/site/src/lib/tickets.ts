export type TicketTone = "male" | "female" | "neutral";

/** Categoria de ingresso cadastrada no painel (tabela ticket_types). */
export type TicketCategory = {
  id: string;
  name: string;
  description: string;
  price_cents: number;
  tone: TicketTone;
  active: boolean;
  sort_order: number;
};

/**
 * Item salvo no pedido. `name` e `priceCents` são uma fotografia da categoria no momento da compra,
 * assim o pedido continua legível mesmo se a categoria mudar de preço ou for removida.
 */
export type CartItem = { type: string; qty: number; name?: string; priceCents?: number };

export const MAX_PER_ORDER = 10;
/** Início da mensagem de erro quando o preço mudou no painel durante a compra. */
export const PRICE_CHANGED = "O preço deste ingresso mudou.";
/** Mensagem quando alguém tenta comprar sem estar logado. */
export const LOGIN_REQUIRED = "Entre ou crie sua conta para comprar.";

/** Ingressos que uma conta pode comprar: os do próprio sexo e os marcados para todos. */
export const allowedFor = (gender: string | null | undefined) => (c: { tone: TicketTone }) =>
  !gender || c.tone === "neutral" || c.tone === gender;
export const MAX_MANUAL_PER_ORDER = 50;

/** Categorias usadas antes do cadastro dinâmico. Só servem para descrever pedidos antigos. */
const LEGACY_NAMES: Record<string, string> = {
  entrada_masculino: "Homem Sem Open Bar",
  entrada_feminino: "Mulher Sem Open Bar",
  lounge: "Homem Open Bar",
  lounge_feminino: "Mulher Open Bar",
  lounge_cortesia: "Open Bar Cortesia",
};

export const cartCount = (items: Pick<CartItem, "qty">[]) => items.reduce((s, i) => s + i.qty, 0);

export function cartTotal(items: { type: string; qty: number }[], categories: TicketCategory[]) {
  return items.reduce((sum, item) => {
    const category = categories.find((c) => c.id === item.type);
    return sum + (category ? category.price_cents * item.qty : 0);
  }, 0);
}

export const countPaidTickets = (items: CartItem[]) =>
  items.reduce((count, item) => count + ((item.priceCents ?? 0) > 0 ? item.qty : 0), 0);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Lê o carrinho da URL no formato "<id>:2,<id>:1". */
export function parseCart(raw: string | undefined): { type: string; qty: number }[] {
  if (!raw) return [];
  const out: { type: string; qty: number }[] = [];
  for (const part of raw.split(",")) {
    const [type, q] = part.split(":");
    const qty = Math.floor(Number(q));
    if (type && UUID.test(type) && qty > 0 && !out.some((i) => i.type === type)) {
      out.push({ type, qty });
    }
  }
  return cartCount(out) > MAX_PER_ORDER ? [] : out;
}

export const serializeCart = (items: { type: string; qty: number }[]) =>
  items
    .filter((i) => i.qty > 0)
    .map((i) => `${i.type}:${i.qty}`)
    .join(",");

export const formatBRL = (cents: number) =>
  cents === 0
    ? "Grátis"
    : (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/** Converte "35", "35,00" ou "R$ 1.234,50" em centavos. */
export function parseBRLToCents(raw: string): number | null {
  const cleaned = raw.replace(/[^\d,.]/g, "");
  if (!cleaned) return null;
  const normalized = cleaned.includes(",") ? cleaned.replace(/\./g, "").replace(",", ".") : cleaned;
  const value = Number(normalized);
  if (!Number.isFinite(value) || value < 0) return null;
  return Math.round(value * 100);
}

export const centsToInput = (cents: number) =>
  (cents / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function isValidCPF(raw: string): boolean {
  const cpf = raw.replace(/\D/g, "");
  if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;
  for (const len of [9, 10]) {
    let sum = 0;
    for (let i = 0; i < len; i++) sum += Number(cpf[i]) * (len + 1 - i);
    const d = ((sum * 10) % 11) % 10;
    if (d !== Number(cpf[len])) return false;
  }
  return true;
}

export const maskCPF = (v: string) =>
  v
    .replace(/\D/g, "")
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");

export const maskPhone = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
};

/** Texto curto do pedido, ex.: "2x Homem, 1x Mulher". */
export function describeOrder(o: { items?: unknown; ticket_type: string; quantity: number }) {
  const items =
    Array.isArray(o.items) && o.items.length
      ? (o.items as CartItem[])
      : [{ type: o.ticket_type, qty: o.quantity }];
  return items.map((i) => `${i.qty}x ${i.name ?? LEGACY_NAMES[i.type] ?? "Ingresso"}`).join(", ");
}

/** Link wa.me para um celular brasileiro (adiciona 55 quando faltar). */
export function whatsappLink(phone: string | null | undefined, text: string) {
  const digits = (phone ?? "").replace(/\D/g, "");
  const target = digits.length >= 10 && digits.length <= 11 ? `55${digits}` : digits;
  return `https://wa.me/${target}?text=${encodeURIComponent(text)}`;
}
