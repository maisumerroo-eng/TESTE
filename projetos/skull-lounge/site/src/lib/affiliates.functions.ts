import { createServerFn } from "@tanstack/react-start";
import { and, desc, eq, isNotNull, isNull, sql } from "drizzle-orm";
import { z } from "zod";
import { requireAdmin } from "./admin-auth";
import { AFFILIATE_TICKETS_PER_REWARD, getAffiliateRewardProgress } from "./affiliate-rewards";
import { getDatabase } from "./database.server";
import { isUniqueViolation } from "./db-errors";
import { CURRENT_EVENT } from "./event";
import { isValidCPF } from "./tickets";
import { affiliates, customers, eventSettings, orders, ticketTypes } from "../../drizzle/schema";

const affiliateIdSchema = z.object({ affiliateId: z.string().uuid() });

function getEventDate(value: string | null | undefined) {
  return value || CURRENT_EVENT.date || null;
}

async function currentEventDate() {
  const [event] = await getDatabase()
    .select({ date: eventSettings.date })
    .from(eventSettings)
    .where(eq(eventSettings.id, 1))
    .limit(1);
  return getEventDate(event?.date);
}

export const listAffiliates = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async () => {
    const database = getDatabase();
    const eventDate = await currentEventDate();
    const [affiliateRows, referrals, rewards] = await Promise.all([
      database
        .select({
          id: affiliates.id,
          name: affiliates.name,
          email: affiliates.email,
          cpf: affiliates.cpf,
          code: affiliates.code,
          reward_ticket_type_id: affiliates.rewardTicketTypeId,
          reward_ticket_name: ticketTypes.name,
          created_at: affiliates.createdAt,
        })
        .from(affiliates)
        .leftJoin(ticketTypes, eq(ticketTypes.id, affiliates.rewardTicketTypeId))
        .orderBy(desc(affiliates.createdAt)),
      database
        .select({
          id: orders.id,
          affiliate_id: orders.affiliateId,
          full_name: orders.fullName,
          email: orders.email,
          quantity: orders.quantity,
          affiliate_ticket_count: orders.affiliateTicketCount,
          amount_cents: orders.amountCents,
          status: orders.status,
          event_date: orders.eventDate,
          created_at: orders.createdAt,
        })
        .from(orders)
        .where(isNotNull(orders.affiliateId))
        .orderBy(desc(orders.createdAt)),
      database
        .select({
          affiliate_id: orders.affiliateRewardForId,
          id: orders.id,
          items: orders.items,
          event_date: orders.eventDate,
          used_at: orders.usedAt,
          created_at: orders.createdAt,
        })
        .from(orders)
        .where(isNotNull(orders.affiliateRewardForId)),
    ]);

    return affiliateRows.map((affiliate) => {
      const affiliateReferrals = referrals.filter((order) => order.affiliate_id === affiliate.id);
      // Só contam ingressos pagos (os grátis não), da festa atual.
      const paidTickets = affiliateReferrals.reduce(
        (sum, order) =>
          sum +
          (order.status === "paid" && order.event_date === eventDate
            ? order.affiliate_ticket_count
            : 0),
        0,
      );
      const rewardsIssued = rewards.filter(
        (reward) => reward.affiliate_id === affiliate.id && reward.event_date === eventDate,
      );
      return {
        ...affiliate,
        referral_orders: affiliateReferrals,
        reward_orders: rewardsIssued,
        progress: getAffiliateRewardProgress(paidTickets, rewardsIssued.length),
      };
    });
  });

const createAffiliateSchema = z.object({
  name: z.string().trim().min(3).max(100),
  email: z.string().trim().email().max(255),
  // Opcional e pode repetir entre afiliados; se vier, precisa ser válido.
  cpf: z
    .string()
    .trim()
    .optional()
    .refine((value) => !value || isValidCPF(value), "CPF inválido"),
  reward_ticket_type_id: z.string().uuid("Escolha o ingresso que o afiliado vai ganhar."),
});

async function assertTicketType(id: string) {
  const [row] = await getDatabase()
    .select({ id: ticketTypes.id })
    .from(ticketTypes)
    .where(eq(ticketTypes.id, id))
    .limit(1);
  if (!row) throw new Error("O ingresso escolhido para a cortesia não existe mais.");
}

export const createAffiliate = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((data) => createAffiliateSchema.parse(data))
  .handler(async ({ data }) => {
    await assertTicketType(data.reward_ticket_type_id);
    const code = `SKULL-${crypto.randomUUID().replaceAll("-", "").slice(0, 10).toUpperCase()}`;
    let affiliate: { id: string; code: string } | undefined;
    try {
      [affiliate] = await getDatabase()
        .insert(affiliates)
        .values({
          name: data.name,
          email: data.email.toLowerCase(),
          cpf: (data.cpf ?? "").replace(/\D/g, ""),
          code,
          rewardTicketTypeId: data.reward_ticket_type_id,
        })
        .returning({ id: affiliates.id, code: affiliates.code });
    } catch (error) {
      if (isUniqueViolation(error)) {
        // Só o e-mail é único: diz qual afiliado já usa, para o painel saber o que fazer.
        const email = data.email.toLowerCase();
        const [existing] = await getDatabase()
          .select({ name: affiliates.name })
          .from(affiliates)
          .where(eq(affiliates.email, email))
          .limit(1);
        if (existing) {
          throw new Error(
            `Este e-mail já é do afiliado "${existing.name}". Use outro e-mail ou o link que ele já tem.`,
          );
        }
        throw new Error("Já existe um afiliado cadastrado com este e-mail.");
      }
      throw error;
    }
    if (!affiliate) throw new Error("Não foi possível criar o link de afiliado.");
    return affiliate;
  });

/** Troca o ingresso que o afiliado ganha nas próximas cortesias (as já emitidas não mudam). */
export const updateAffiliateReward = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((data) =>
    affiliateIdSchema.extend({ reward_ticket_type_id: z.string().uuid() }).parse(data),
  )
  .handler(async ({ data }) => {
    await assertTicketType(data.reward_ticket_type_id);
    await getDatabase()
      .update(affiliates)
      .set({ rewardTicketTypeId: data.reward_ticket_type_id })
      .where(eq(affiliates.id, data.affiliateId));
    return { ok: true };
  });

export const issueAffiliateReward = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((data) => affiliateIdSchema.parse(data))
  .handler(async ({ data }) => {
    const database = getDatabase();
    const eventDate = await currentEventDate();
    const eventKey = `${data.affiliateId}:${eventDate ?? "no-event-date"}`;

    return database.transaction(async (tx) => {
      // Trava por afiliado: dois cliques seguidos não emitem duas cortesias.
      await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${eventKey}, 0))`);
      const [affiliate] = await tx
        .select({
          id: affiliates.id,
          name: affiliates.name,
          email: affiliates.email,
          cpf: affiliates.cpf,
          rewardTypeId: affiliates.rewardTicketTypeId,
          rewardName: ticketTypes.name,
        })
        .from(affiliates)
        .leftJoin(ticketTypes, eq(ticketTypes.id, affiliates.rewardTicketTypeId))
        .where(eq(affiliates.id, data.affiliateId))
        .limit(1);
      if (!affiliate) throw new Error("Afiliado não encontrado.");
      if (!affiliate.rewardTypeId || !affiliate.rewardName) {
        throw new Error("Escolha qual ingresso este afiliado ganha antes de liberar a cortesia.");
      }

      const eventCondition = eventDate ? eq(orders.eventDate, eventDate) : isNull(orders.eventDate);
      const [sales] = await tx
        .select({ tickets: sql<number>`coalesce(sum(${orders.affiliateTicketCount}), 0)::int` })
        .from(orders)
        .where(
          and(eq(orders.affiliateId, affiliate.id), eq(orders.status, "paid"), eventCondition),
        );
      const [issued] = await tx
        .select({ count: sql<number>`count(*)::int` })
        .from(orders)
        .where(and(eq(orders.affiliateRewardForId, affiliate.id), eventCondition));
      const progress = getAffiliateRewardProgress(sales?.tickets ?? 0, issued?.count ?? 0);
      if (progress.availableRewards < 1) {
        throw new Error(
          `Este afiliado ainda não completou mais ${AFFILIATE_TICKETS_PER_REWARD} ingressos pagos indicados.`,
        );
      }

      // Se o afiliado tem conta no site com o mesmo e-mail, a cortesia aparece em "Meus ingressos".
      const [account] = await tx
        .select({ id: customers.id })
        .from(customers)
        .where(eq(customers.email, affiliate.email))
        .limit(1);

      const name = `${affiliate.rewardName} (cortesia de afiliado)`;
      const [order] = await tx
        .insert(orders)
        .values({
          fullName: affiliate.name,
          email: affiliate.email,
          cpf: affiliate.cpf,
          cpfEventKey: null,
          customerId: account?.id ?? null,
          ticketType: affiliate.rewardTypeId,
          quantity: 1,
          items: [{ type: affiliate.rewardTypeId, qty: 1, name, priceCents: 0 }],
          eventDate,
          amountCents: 0,
          paidAmountCents: 0,
          paymentMethod: "manual",
          captureMethod: "afiliado",
          notes: `Cortesia de afiliado (${AFFILIATE_TICKETS_PER_REWARD} ingressos pagos indicados)`,
          status: "paid",
          paidAt: new Date().toISOString(),
          affiliateRewardForId: affiliate.id,
        })
        .returning({ id: orders.id });
      if (!order) throw new Error("Não foi possível emitir o ingresso cortesia.");
      return { orderId: order.id, ticketName: name };
    });
  });
