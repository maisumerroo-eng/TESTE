import { createServerFn } from "@tanstack/react-start";
import { and, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import { z } from "zod";
import { rateLimit } from "./rate-limit.server";
import { requireAdmin } from "./admin-auth";
import {
  MAX_MANUAL_PER_ORDER,
  MAX_PER_ORDER,
  cartCount,
  countPaidTickets,
  formatBRL,
  isValidCPF,
  LOGIN_REQUIRED,
  PRICE_CHANGED,
  type CartItem,
} from "./tickets";
import { CURRENT_EVENT } from "./event";
import { getDatabase } from "./database.server";
import { InfinitePayError, createCheckoutLink } from "./infinitepay.server";
import { currentCustomerId } from "./customer-session.server";
import {
  confirmInfinitePayOrder,
  getInfinitePayHandle,
  PAYMENT_WINDOW_MINUTES,
  purgeAbandonedOrders,
  recheckStoredPayment,
  siteOrigin,
} from "./payments.server";
import { affiliates, customers, eventSettings, orders, ticketTypes } from "../../drizzle/schema";

const itemsSchema = (max: number) =>
  z
    .array(z.object({ type: z.string().uuid(), qty: z.number().int().min(1).max(max) }))
    .min(1, "Escolha pelo menos um ingresso.")
    .refine(
      (items) =>
        new Set(items.map((item) => item.type)).size === items.length && cartCount(items) <= max,
      `Até ${max} ingressos por pedido.`,
    );

const orderSchema = z.object({
  full_name: z.string().trim().min(3).max(100),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(20).optional(),
  // CPF é opcional; se vier, precisa ser válido.
  cpf: z
    .string()
    .trim()
    .optional()
    .refine((value) => !value || isValidCPF(value), "CPF inválido"),
  affiliate_code: z
    .string()
    .trim()
    .min(4)
    .max(32)
    .regex(/^[A-Z0-9-]+$/i)
    .optional(),
  items: itemsSchema(MAX_PER_ORDER),
  /** Total que o comprador viu na tela; se o preço mudou no painel, o pedido não é criado. */
  expected_total_cents: z.number().int().min(0).optional(),
});

/** Monta os itens do pedido a partir do banco: o preço nunca vem do navegador. */
async function priceItems(
  requested: { type: string; qty: number }[],
  {
    includeInactive = false,
    gender,
  }: { includeInactive?: boolean; gender?: "male" | "female" } = {},
) {
  const rows = await getDatabase()
    .select({
      id: ticketTypes.id,
      name: ticketTypes.name,
      priceCents: ticketTypes.priceCents,
      active: ticketTypes.active,
      tone: ticketTypes.tone,
    })
    .from(ticketTypes)
    .where(
      inArray(
        ticketTypes.id,
        requested.map((item) => item.type),
      ),
    );
  const items: CartItem[] = requested.map((item) => {
    const row = rows.find((r) => r.id === item.type);
    if (!row || (!row.active && !includeInactive)) {
      throw new Error("Um dos ingressos escolhidos não está mais à venda. Atualize a página.");
    }
    // Ingresso de homem só para conta de homem, de mulher só para mulher; "todos" livre.
    if (gender && row.tone !== "neutral" && row.tone !== gender) {
      throw new Error(
        `O ingresso "${row.name}" é só para ${row.tone === "male" ? "homens" : "mulheres"}.`,
      );
    }
    return { type: row.id, qty: item.qty, name: row.name, priceCents: row.priceCents };
  });
  const amount = items.reduce((sum, item) => sum + (item.priceCents ?? 0) * item.qty, 0);
  return { items, amount };
}

async function currentEvent() {
  const [event] = await getDatabase()
    .select({
      date: eventSettings.date,
      salesOpen: eventSettings.salesOpen,
      title: eventSettings.title,
    })
    .from(eventSettings)
    .where(eq(eventSettings.id, 1))
    .limit(1);
  return {
    date: event?.date || CURRENT_EVENT.date || null,
    salesOpen: event?.salesOpen ?? true,
    title: event?.title ?? CURRENT_EVENT.title,
  };
}

export const createOrder = createServerFn({ method: "POST" })
  .inputValidator((data) => orderSchema.parse(data))
  .handler(async ({ data }) => {
    rateLimit("pedido", 12, 10 * 60_000);
    const database = getDatabase();
    const event = await currentEvent();
    if (!event.salesOpen) throw new Error("As vendas desta festa estão encerradas.");
    // Comprar exige conta: é ela que diz se a pessoa é homem ou mulher.
    const customerId = currentCustomerId();
    if (!customerId) throw new Error(LOGIN_REQUIRED);
    const [customer] = await database
      .select({ gender: customers.gender })
      .from(customers)
      .where(eq(customers.id, customerId))
      .limit(1);
    if (!customer) throw new Error(LOGIN_REQUIRED);
    if (customer.gender !== "male" && customer.gender !== "female") {
      throw new Error("Complete seu perfil em Minha conta (homem ou mulher) para comprar.");
    }
    const { items, amount } = await priceItems(data.items, { gender: customer.gender });
    if (data.expected_total_cents !== undefined && data.expected_total_cents !== amount) {
      throw new Error(
        `${PRICE_CHANGED} O total agora é ${formatBRL(amount)}. Confira e confirme de novo.`,
      );
    }
    const free = amount === 0;
    const id = crypto.randomUUID();
    const cpf = (data.cpf ?? "").replace(/\D/g, "");
    const eventDate = event.date;
    const affiliateCode = data.affiliate_code?.toUpperCase();
    const [affiliate] = affiliateCode
      ? await database
          .select({ id: affiliates.id, email: affiliates.email, cpf: affiliates.cpf })
          .from(affiliates)
          .where(eq(affiliates.code, affiliateCode))
          .limit(1)
      : [];
    // Código de afiliado inválido (apagado, digitado errado) nunca impede a compra: só não conta.
    const referredBy =
      affiliate &&
      affiliate.email !== data.email.trim().toLowerCase() &&
      (!cpf || affiliate.cpf !== cpf)
        ? affiliate
        : undefined;

    // Pedidos que nunca foram pagos (link vencido) são cancelados antes de criar o novo.
    await purgeAbandonedOrders();

    // O mesmo CPF pode comprar quantas vezes quiser. Cada pedido é independente e tem o próprio
    // QR Code (UUID aleatório, com índice único no banco), que só é aceito uma vez no check-in.
    const [row] = await database
      .insert(orders)
      .values({
        id,
        fullName: data.full_name,
        email: data.email,
        paymentMethod: free ? "manual" : "infinitepay",
        ticketType: items[0]!.type,
        quantity: cartCount(items),
        items,
        eventDate,
        phone: data.phone || null,
        cpf,
        cpfEventKey: null,
        customerId,
        qrToken: crypto.randomUUID(),
        affiliateId: referredBy?.id ?? null,
        affiliateTicketCount: referredBy ? countPaidTickets(items) : 0,
        amountCents: amount,
        status: free ? "paid" : "pending",
        paymentIdempotencyKey: `skull-order-${id}`,
        paidAt: free ? new Date().toISOString() : null,
      })
      .returning({ id: orders.id });
    if (!row) throw new Error("Não foi possível criar o pedido.");
    return { id: row.id, free };
  });

/** Cria (ou reaproveita) o link do checkout InfinitePay do pedido e devolve a URL. */
export const startCheckout = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => {
    rateLimit("pagamento", 20, 10 * 60_000);
    const database = getDatabase();
    const [order] = await database
      .select({
        id: orders.id,
        fullName: orders.fullName,
        email: orders.email,
        phone: orders.phone,
        items: orders.items,
        amountCents: orders.amountCents,
        status: orders.status,
        checkoutUrl: orders.checkoutUrl,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .where(eq(orders.id, data.id))
      .limit(1);
    if (!order) throw new Error("Pedido não encontrado.");
    if (order.status !== "pending") throw new Error("Este pedido não está aguardando pagamento.");
    // O link vale ${PAYMENT_WINDOW_MINUTES} min a partir do pedido; depois disso, monta outro pedido.
    if (Date.now() - new Date(order.createdAt).getTime() > PAYMENT_WINDOW_MINUTES * 60_000) {
      throw new Error("Este pedido venceu sem pagamento. Monte um novo pedido para comprar.");
    }
    if (order.checkoutUrl) return { url: order.checkoutUrl };

    const event = await currentEvent();
    const origin = siteOrigin();
    const paidItems = (order.items ?? []).filter((item) => (item.priceCents ?? 0) > 0);
    if (!paidItems.length) throw new Error("Este pedido não tem itens pagos.");
    try {
      const url = await createCheckoutLink({
        handle: await getInfinitePayHandle(),
        orderNsu: order.id,
        items: paidItems.map((item) => ({
          description: `${event.title} · ${item.name ?? "Ingresso"}`,
          quantity: item.qty,
          priceCents: item.priceCents ?? 0,
        })),
        redirectUrl: `${origin}/pedido/${order.id}`,
        validUntil: new Date(Date.now() + PAYMENT_WINDOW_MINUTES * 60_000),
        webhookUrl: `${origin}/api/public/webhook/infinitepay`,
        customer: { name: order.fullName, email: order.email, phone: order.phone },
      });
      await database
        .update(orders)
        .set({ checkoutUrl: url })
        .where(and(eq(orders.id, order.id), eq(orders.status, "pending")));
      return { url };
    } catch (error) {
      if (error instanceof InfinitePayError) {
        throw new Error(
          error.code === "external_checkout_not_enabled"
            ? "O pagamento online está em manutenção. Chame a Skull no WhatsApp para garantir seu ingresso."
            : "A InfinitePay não conseguiu abrir o pagamento agora. Tente de novo em instantes.",
        );
      }
      throw error;
    }
  });

/** Chamado quando o comprador volta do checkout com slug e transaction_nsu na URL. */
export const confirmPayment = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z
      .object({
        id: z.string().uuid(),
        slug: z.string().trim().min(1).max(200),
        transaction_nsu: z.string().trim().min(1).max(200),
        receipt_url: z.string().url().max(500).optional(),
        order_nsu: z.string().trim().max(200).optional(),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const result = await confirmInfinitePayOrder({
      orderId: data.id,
      slug: data.slug,
      transactionNsu: data.transaction_nsu,
      receiptUrl: data.receipt_url,
      redirectOrderNsu: data.order_nsu,
    });
    return { result };
  });

export const getOrder = createServerFn({ method: "GET" })
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => {
    const [order] = await getDatabase()
      .select({
        id: orders.id,
        full_name: orders.fullName,
        ticket_type: orders.ticketType,
        quantity: orders.quantity,
        items: orders.items,
        event_date: orders.eventDate,
        event_title: eventSettings.title,
        event_time: eventSettings.time,
        event_end_time: eventSettings.endTime,
        event_venue: eventSettings.venue,
        event_address: eventSettings.address,
        event_city: eventSettings.city,
        amount_cents: orders.amountCents,
        payment_method: orders.paymentMethod,
        status: orders.status,
        qr_token: orders.qrToken,
        checkout_url: orders.checkoutUrl,
        pix_copy_paste: orders.pixCopyPaste,
        pix_qr_code_base64: orders.pixQrCodeBase64,
        used_at: orders.usedAt,
        created_at: orders.createdAt,
      })
      .from(orders)
      .leftJoin(eventSettings, eq(eventSettings.id, 1))
      .where(eq(orders.id, data.id))
      .limit(1);
    if (!order) return null;
    return {
      ...order,
      event_title: order.event_title ?? CURRENT_EVENT.title,
      event_time: order.event_time ?? CURRENT_EVENT.time,
      event_end_time: order.event_end_time ?? CURRENT_EVENT.endTime,
      event_venue: order.event_venue ?? CURRENT_EVENT.venue,
      event_address: order.event_address ?? CURRENT_EVENT.address,
      event_city: order.event_city ?? CURRENT_EVENT.city,
      qr_token: order.status === "paid" ? order.qr_token : null,
    };
  });

export const listOrders = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async ({ context }) => {
    await purgeAbandonedOrders();
    return getDatabase()
      .select({
        id: orders.id,
        full_name: orders.fullName,
        email: orders.email,
        phone: orders.phone,
        cpf: orders.cpf,
        ticket_type: orders.ticketType,
        quantity: orders.quantity,
        items: orders.items,
        event_date: orders.eventDate,
        amount_cents: orders.amountCents,
        payment_method: orders.paymentMethod,
        capture_method: orders.captureMethod,
        status: orders.status,
        external_payment_id: orders.externalPaymentId,
        receipt_url: orders.receiptUrl,
        has_payment_data: sql<boolean>`${orders.paymentSlug} is not null and ${orders.externalPaymentId} is not null`,
        notes: orders.notes,
        used_at: orders.usedAt,
        created_at: orders.createdAt,
      })
      .from(orders)
      .orderBy(desc(orders.createdAt))
      .limit(300);
  });

/** Números da festa atual para a aba Visão geral do painel. */
export const getSalesOverview = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async ({ context }) => {
    await purgeAbandonedOrders();
    const database = getDatabase();
    const event = await currentEvent();
    const scope = event.date
      ? sql`orders.event_date = ${event.date}`
      : sql`orders.event_date is null`;

    const [totals] = await database.execute<{
      paid_orders: number;
      pending_orders: number;
      people: number;
      inside: number;
      revenue: number;
      online_revenue: number;
      whatsapp_revenue: number;
    }>(sql`
      select
        count(*) filter (where status = 'paid')::int as paid_orders,
        count(*) filter (where status = 'pending')::int as pending_orders,
        coalesce(sum(quantity) filter (where status = 'paid'), 0)::int as people,
        coalesce(sum(quantity) filter (where status = 'paid' and used_at is not null), 0)::int as inside,
        coalesce(sum(amount_cents) filter (where status = 'paid'), 0)::int as revenue,
        coalesce(sum(amount_cents) filter (where status = 'paid' and payment_method <> 'manual'), 0)::int as online_revenue,
        coalesce(sum(amount_cents) filter (where status = 'paid' and capture_method = 'whatsapp'), 0)::int as whatsapp_revenue
      from orders where ${scope}`);

    // Pedidos pagos de outra data (ex.: a data da festa mudou depois da venda). Não somam acima,
    // mas aparecem no painel para ninguém achar que sumiram.
    const otherScope = event.date
      ? sql`orders.event_date is distinct from ${event.date}`
      : sql`orders.event_date is not null`;
    const [others] = await database.execute<{
      orders: number;
      people: number;
      inside: number;
      revenue: number;
    }>(sql`
      select count(*)::int as orders,
             coalesce(sum(quantity), 0)::int as people,
             coalesce(sum(quantity) filter (where used_at is not null), 0)::int as inside,
             coalesce(sum(amount_cents), 0)::int as revenue
      from orders where status = 'paid' and ${otherScope}`);

    const byCategory = await database.execute<{ name: string; qty: number; revenue: number }>(sql`
      select coalesce(item->>'name', item->>'type') as name,
             sum((item->>'qty')::int)::int as qty,
             coalesce(sum((item->>'qty')::int * coalesce((item->>'priceCents')::int, 0)), 0)::int as revenue
      from orders, jsonb_array_elements(coalesce(orders.items, '[]'::jsonb)) as item
      where orders.status = 'paid' and ${scope}
      group by 1 order by 2 desc`);

    const byDay = await database.execute<{ day: string; people: number; revenue: number }>(sql`
      select to_char((coalesce(paid_at, created_at) at time zone 'America/Sao_Paulo')::date, 'YYYY-MM-DD') as day,
             sum(quantity)::int as people,
             sum(amount_cents)::int as revenue
      from orders
      where status = 'paid' and ${scope}
        and coalesce(paid_at, created_at) > now() - interval '21 days'
      group by 1 order by 1`);

    return {
      event: { title: event.title, date: event.date, sales_open: event.salesOpen },
      totals: totals ?? {
        paid_orders: 0,
        pending_orders: 0,
        people: 0,
        inside: 0,
        revenue: 0,
        online_revenue: 0,
        whatsapp_revenue: 0,
      },
      others: others ?? { orders: 0, people: 0, inside: 0, revenue: 0 },
      byCategory: Array.from(byCategory).map((r) => ({
        ...r,
        qty: Number(r.qty),
        revenue: Number(r.revenue),
      })),
      byDay: Array.from(byDay).map((r) => ({
        ...r,
        people: Number(r.people),
        revenue: Number(r.revenue),
      })),
    };
  });

const manualSchema = z.object({
  full_name: z.string().trim().min(3, "Informe o nome completo.").max(100),
  phone: z.string().trim().min(10, "Informe o WhatsApp com DDD.").max(20),
  cpf: z
    .string()
    .trim()
    .optional()
    .refine((value) => !value || isValidCPF(value), "CPF inválido"),
  email: z.string().trim().email().max(255).optional().or(z.literal("")),
  items: itemsSchema(MAX_MANUAL_PER_ORDER),
  amount_cents: z.number().int().min(0).max(100_000_000),
  notes: z.string().trim().max(300).optional(),
  /** Venda feita por um afiliado (conta para a cortesia dele). */
  affiliate_id: z.string().uuid().optional(),
});

/** Ingresso para quem pagou direto (WhatsApp, Pix na mão). Já nasce pago e com QR válido. */
export const issueManualTicket = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((data) => manualSchema.parse(data))
  .handler(async ({ data, context }) => {
    const event = await currentEvent();
    const { items } = await priceItems(data.items, { includeInactive: true });
    if (data.affiliate_id) {
      const [found] = await getDatabase()
        .select({ id: affiliates.id })
        .from(affiliates)
        .where(eq(affiliates.id, data.affiliate_id))
        .limit(1);
      if (!found) throw new Error("Afiliado não encontrado.");
    }
    const [created] = await getDatabase()
      .insert(orders)
      .values({
        fullName: data.full_name,
        email: data.email || "",
        phone: data.phone,
        cpf: (data.cpf ?? "").replace(/\D/g, ""),
        cpfEventKey: null,
        ticketType: items[0]!.type,
        quantity: cartCount(items),
        items,
        eventDate: event.date,
        amountCents: data.amount_cents,
        paidAmountCents: data.amount_cents,
        paymentMethod: "manual",
        captureMethod: "whatsapp",
        // Só ingressos pagos contam para o afiliado (mesma regra das vendas pelo site).
        affiliateId: data.affiliate_id ?? null,
        affiliateTicketCount: data.affiliate_id ? countPaidTickets(items) : 0,
        notes: data.notes || "Emitido no painel (pagamento pelo WhatsApp)",
        status: "paid",
        paidAt: new Date().toISOString(),
      })
      .returning({ id: orders.id });
    if (!created) throw new Error("Não foi possível emitir o ingresso.");
    return {
      id: created.id,
      url: `${siteOrigin()}/pedido/${created.id}`,
      event_title: event.title,
    };
  });

/**
 * O próprio comprador desiste de um pedido que ainda não pagou. Só apaga pedido pendente da conta
 * logada e sem nenhum sinal de pagamento (sem retorno da InfinitePay).
 */
export const cancelMyPendingOrder = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => {
    rateLimit("cancelar", 20, 10 * 60_000);
    const customerId = currentCustomerId();
    if (!customerId) throw new Error("Entre na sua conta para cancelar o pedido.");
    const deleted = await getDatabase()
      .delete(orders)
      .where(
        and(
          eq(orders.id, data.id),
          eq(orders.customerId, customerId),
          eq(orders.status, "pending"),
          isNull(orders.paymentSlug),
        ),
      )
      .returning({ id: orders.id });
    if (!deleted.length) {
      throw new Error("Este pedido não pode ser cancelado aqui. Fale com a Skull no WhatsApp.");
    }
    return { ok: true };
  });

/** Painel: consulta de novo a InfinitePay para um pedido pendente que já voltou do checkout. */
export const recheckPayment = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => ({ result: await recheckStoredPayment(data.id) }));

/**
 * Painel: libera manualmente um pedido pendente (ex.: o pagamento aparece no app da InfinitePay
 * mas a confirmação automática não chegou). O QR do pedido passa a valer na hora.
 */
export const markOrderPaid = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => {
    const [updated] = await getDatabase()
      .update(orders)
      .set({
        status: "paid",
        paidAt: new Date().toISOString(),
        notes: sql`concat_ws(' | ', ${orders.notes}, ${`Marcado como pago no painel em ${new Date().toISOString()}`}::text)`,
      })
      .where(and(eq(orders.id, data.id), inArray(orders.status, ["pending", "cancelled"])))
      .returning({ id: orders.id });
    if (!updated) throw new Error("Este pedido já está pago ou não existe.");
    return { ok: true };
  });

export const cancelOrder = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => {
    // Cancelar = apagar. O QR Code do pedido deixa de existir e não passa mais no check-in.
    await getDatabase().delete(orders).where(eq(orders.id, data.id));
    return { ok: true };
  });

export const checkInTicket = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((data) => z.object({ token: z.string().trim().min(1).max(200) }).parse(data))
  .handler(async ({ data, context }) => {
    const token = data.token.replace(/^SKULL:/, "");
    if (!z.string().uuid().safeParse(token).success) return { result: "invalid" as const };

    const database = getDatabase();
    const [order] = await database
      .select({
        id: orders.id,
        full_name: orders.fullName,
        cpf: orders.cpf,
        ticket_type: orders.ticketType,
        items: orders.items,
        quantity: orders.quantity,
        status: orders.status,
        used_at: orders.usedAt,
      })
      .from(orders)
      .where(eq(orders.qrToken, token))
      .limit(1);
    if (!order) return { result: "invalid" as const };
    if (order.status !== "paid") return { result: "unpaid" as const, order };
    if (order.used_at) return { result: "used" as const, order };

    const usedAt = new Date().toISOString();
    const [admitted] = await database
      .update(orders)
      .set({ usedAt })
      .where(and(eq(orders.id, order.id), eq(orders.status, "paid"), isNull(orders.usedAt)))
      .returning({ id: orders.id });
    if (admitted) return { result: "ok" as const, order: { ...order, used_at: usedAt } };

    const [latest] = await database
      .select({ status: orders.status, used_at: orders.usedAt })
      .from(orders)
      .where(eq(orders.id, order.id))
      .limit(1);
    if (!latest) return { result: "invalid" as const };
    if (latest.status !== "paid")
      return { result: "unpaid" as const, order: { ...order, ...latest } };
    return { result: "used" as const, order: { ...order, used_at: latest.used_at } };
  });
