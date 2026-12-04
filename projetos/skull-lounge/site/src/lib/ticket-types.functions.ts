import { createServerFn } from "@tanstack/react-start";
import { asc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { requireAdmin } from "./admin-auth";
import { getDatabase } from "./database.server";
import type { TicketCategory, TicketTone } from "./tickets";
import { ticketTypes } from "../../drizzle/schema";

const columns = {
  id: ticketTypes.id,
  name: ticketTypes.name,
  description: ticketTypes.description,
  price_cents: ticketTypes.priceCents,
  tone: ticketTypes.tone,
  active: ticketTypes.active,
  sort_order: ticketTypes.sortOrder,
};

const asCategory = (row: { tone: string } & Omit<TicketCategory, "tone">): TicketCategory => ({
  ...row,
  tone: (["male", "female", "neutral"].includes(row.tone) ? row.tone : "neutral") as TicketTone,
});

/** Categorias à venda no site, na ordem definida no painel. */
export const listPublicTicketTypes = createServerFn({ method: "GET" }).handler(
  async (): Promise<TicketCategory[]> => {
    const rows = await getDatabase()
      .select(columns)
      .from(ticketTypes)
      .where(eq(ticketTypes.active, true))
      .orderBy(asc(ticketTypes.sortOrder), asc(ticketTypes.createdAt));
    return rows.map(asCategory);
  },
);

export const listAdminTicketTypes = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async ({ context }): Promise<(TicketCategory & { sold: number })[]> => {
    const database = getDatabase();
    const rows = await database
      .select(columns)
      .from(ticketTypes)
      .orderBy(asc(ticketTypes.sortOrder), asc(ticketTypes.createdAt));
    const sold = await database.execute<{ type: string; sold: number }>(sql`
      select item->>'type' as type, coalesce(sum((item->>'qty')::int), 0)::int as sold
      from orders, jsonb_array_elements(coalesce(orders.items, '[]'::jsonb)) as item
      where orders.status = 'paid'
      group by 1`);
    const soldMap = new Map(Array.from(sold).map((r) => [r.type, Number(r.sold)]));
    return rows.map((row) => ({ ...asCategory(row), sold: soldMap.get(row.id) ?? 0 }));
  });

const saveSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, "Dê um nome para o ingresso.").max(60),
  description: z.string().trim().max(160),
  price_cents: z.number().int().min(0).max(10_000_000),
  tone: z.enum(["male", "female", "neutral"]),
  active: z.boolean(),
  sort_order: z.number().int().min(0).max(1000),
});

export const saveTicketType = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((data) => saveSchema.parse(data))
  .handler(async ({ data, context }) => {
    if (data.price_cents > 0 && data.price_cents < 100) {
      throw new Error(
        "Ingressos pagos precisam custar pelo menos R$ 1,00 (mínimo da InfinitePay).",
      );
    }
    const fields = {
      name: data.name,
      description: data.description,
      priceCents: data.price_cents,
      tone: data.tone,
      active: data.active,
      sortOrder: data.sort_order,
    };
    const id = data.id ?? crypto.randomUUID();
    await getDatabase()
      .insert(ticketTypes)
      .values({ id, ...fields })
      .onConflictDoUpdate({ target: ticketTypes.id, set: fields });
    return { id };
  });

export const deleteTicketType = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    // Pedidos guardam nome e preço do item, então remover a categoria não apaga o histórico.
    await getDatabase().delete(ticketTypes).where(eq(ticketTypes.id, data.id));
    return { ok: true };
  });
