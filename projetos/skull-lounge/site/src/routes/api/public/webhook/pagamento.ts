import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { and, eq, or } from "drizzle-orm";
import { getDatabase } from "@/lib/database.server";
import { verifyZPayWebhookSignature } from "@/lib/zpay-webhook";
import { orders } from "../../../../../drizzle/schema";

const webhookSchema = z.object({
  event: z.string().max(100),
  livemode: z.boolean().optional(),
  data: z.object({
    id: z.string().min(1).max(200),
    status: z.string().max(50),
    amount: z.number().finite().nonnegative(),
    paymentMethod: z.string().max(50).optional(),
    idempotencyKey: z.string().max(200).optional(),
    paidAt: z.string().datetime().optional(),
  }),
});

export const Route = createFileRoute("/api/public/webhook/pagamento")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env["PAYMENT_WEBHOOK_SECRET"];
        if (!secret) return new Response("Webhook não configurado", { status: 503 });
        const body = await request.text();
        if (
          !verifyZPayWebhookSignature(
            body,
            request.headers.get("x-zpay-timestamp"),
            request.headers.get("x-zpay-signature"),
            secret,
          )
        ) {
          return new Response("Unauthorized", { status: 401 });
        }

        let json: unknown;
        try {
          json = JSON.parse(body);
        } catch {
          return new Response("Bad request", { status: 400 });
        }
        const parsed = webhookSchema.safeParse(json);
        if (!parsed.success) return new Response("Bad request", { status: 400 });
        const { event, livemode, data } = parsed.data;
        if (request.headers.get("x-zpay-event") !== event) {
          return new Response("Event header does not match payload", { status: 400 });
        }
        if (
          event !== "payment.paid" ||
          livemode === false ||
          data.id.startsWith("sbx_") ||
          data.status !== "paid"
        ) {
          return Response.json({ ok: true, ignored: true });
        }
        if (data.paymentMethod && data.paymentMethod !== "pix") {
          return Response.json({ ok: true, ignored: true });
        }

        const paymentMatch = data.idempotencyKey
          ? or(
              eq(orders.externalPaymentId, data.id),
              eq(orders.paymentIdempotencyKey, data.idempotencyKey),
            )
          : eq(orders.externalPaymentId, data.id);
        const database = getDatabase();
        const [order] = await database
          .select({
            id: orders.id,
            status: orders.status,
            amountCents: orders.amountCents,
          })
          .from(orders)
          .where(paymentMatch)
          .limit(1);
        if (!order) return new Response("Pedido ainda não localizado", { status: 503 });
        if (Math.round(data.amount * 100) !== order.amountCents) {
          console.error("Valor do webhook Z.PAY não confere com o pedido", {
            orderId: order.id,
            paymentId: data.id,
          });
          return new Response("Valor do pagamento não confere", { status: 422 });
        }
        if (order.status === "paid") return Response.json({ ok: true });
        if (order.status !== "pending") return Response.json({ ok: true, ignored: true });

        const [updated] = await database
          .update(orders)
          .set({
            status: "paid",
            externalPaymentId: data.id,
            paidAt: data.paidAt ?? new Date().toISOString(),
          })
          .where(and(eq(orders.id, order.id), eq(orders.status, "pending")))
          .returning({ id: orders.id });
        if (!updated) return new Response("Pedido alterado durante a confirmação", { status: 503 });
        return Response.json({ ok: true });
      },
    },
  },
});
