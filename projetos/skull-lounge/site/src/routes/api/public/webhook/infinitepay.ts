import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { confirmInfinitePayOrder } from "@/lib/payments.server";

// A InfinitePay não assina o webhook. Os dados recebidos servem só para localizar o pagamento;
// a liberação depende da consulta a /payment_check feita em confirmInfinitePayOrder.
const payloadSchema = z.object({
  invoice_slug: z.string().min(1).max(200),
  transaction_nsu: z.string().min(1).max(200),
  order_nsu: z.string().uuid(),
  receipt_url: z.string().url().max(500).optional().nullable(),
});

export const Route = createFileRoute("/api/public/webhook/infinitepay")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let json: unknown;
        try {
          json = await request.json();
        } catch {
          return Response.json({ success: false, message: "JSON inválido" }, { status: 400 });
        }
        const parsed = payloadSchema.safeParse(json);
        if (!parsed.success) {
          return Response.json({ success: false, message: "Payload inválido" }, { status: 400 });
        }
        try {
          const result = await confirmInfinitePayOrder({
            orderId: parsed.data.order_nsu,
            slug: parsed.data.invoice_slug,
            transactionNsu: parsed.data.transaction_nsu,
            receiptUrl: parsed.data.receipt_url,
          });
          if (result === "paid" || result === "already_paid") {
            return Response.json({ success: true, message: null });
          }
          // 400 faz a InfinitePay tentar de novo (ex.: pagamento ainda não consolidado).
          return Response.json({ success: false, message: result }, { status: 400 });
        } catch (error) {
          console.error("Falha ao processar webhook InfinitePay", {
            order: parsed.data.order_nsu,
            error: error instanceof Error ? error.message : String(error),
          });
          return Response.json({ success: false, message: "Erro ao confirmar" }, { status: 400 });
        }
      },
    },
  },
});
