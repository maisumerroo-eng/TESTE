import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { z } from "zod";
import { Download, Share2 } from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/SiteHeader";
import {
  cancelMyPendingOrder,
  confirmPayment,
  getOrder,
  startCheckout,
} from "@/lib/orders.functions";
import { describeOrder, formatBRL, whatsappLink } from "@/lib/tickets";
import { formatDateParts } from "@/lib/dates";
import { generateTicketPdf } from "@/lib/ticket-pdf";
import { BrandLoader, FadeImage, Skeleton } from "@/components/loading";

export const Route = createFileRoute("/pedido/$id")({
  // Parâmetros que a InfinitePay acrescenta ao voltar do checkout.
  validateSearch: z.object({
    slug: z.string().max(200).optional().catch(undefined),
    transaction_nsu: z.string().max(200).optional().catch(undefined),
    order_nsu: z.string().max(200).optional().catch(undefined),
    receipt_url: z.string().url().max(500).optional().catch(undefined),
    capture_method: z.string().max(40).optional().catch(undefined),
  }),
  head: () => ({
    meta: [
      { title: "Seu ingresso · Skull" },
      {
        name: "description",
        content: "Acompanhe o pagamento e acesse o QR Code do seu ingresso Skull.",
      },
      { property: "og:title", content: "Seu ingresso · Skull" },
      { property: "og:description", content: "QR Code do seu ingresso." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Pedido,
});

function Pedido() {
  const { id } = Route.useParams();
  const search = Route.useSearch();
  const fetchOrder = useServerFn(getOrder);
  const openCheckout = useServerFn(startCheckout);
  const confirm = useServerFn(confirmPayment);
  const cancelMine = useServerFn(cancelMyPendingOrder);
  const [creatingPayment, setCreatingPayment] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const confirmedOnce = useRef(false);
  const [ticketPdfUrl, setTicketPdfUrl] = useState<string>();
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const {
    data: order,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["order", id],
    queryFn: () => fetchOrder({ data: { id } }),
    refetchInterval: (q) => (q.state.data?.status === "pending" ? 5000 : false),
  });
  const [qr, setQr] = useState<string>();
  useEffect(() => {
    if (order?.qr_token) {
      QRCode.toDataURL(`SKULL:${order.qr_token}`, { width: 480, margin: 1 })
        .then(setQr)
        .catch(() => toast.error("Não foi possível gerar o QR Code."));
    }
  }, [order?.qr_token]);

  useEffect(() => {
    if (order?.status !== "paid" || !qr) return;
    let active = true;
    let objectUrl: string | undefined;
    setGeneratingPdf(true);
    void generateTicketPdf(order, qr)
      .then((pdf) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(pdf);
        setTicketPdfUrl(objectUrl);
      })
      .catch(() => {
        if (active) toast.error("Não foi possível preparar o ingresso em PDF.");
      })
      .finally(() => {
        if (active) setGeneratingPdf(false);
      });
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [order, qr]);

  // Voltou do checkout da InfinitePay: confirma o pagamento no servidor (que consulta a InfinitePay).
  useEffect(() => {
    if (confirmedOnce.current || order?.status !== "pending") return;
    if (!search.slug || !search.transaction_nsu) return;
    confirmedOnce.current = true;
    setConfirming(true);
    const payload = {
      id,
      slug: search.slug,
      transaction_nsu: search.transaction_nsu,
      receipt_url: search.receipt_url,
      order_nsu: search.order_nsu,
    };
    // O Pix pode levar alguns segundos para constar como pago na InfinitePay:
    // tenta a cada 6 s por até ~3 minutos, parando assim que liberar.
    let tries = 0;
    let stopped = false;
    const attempt = async () => {
      if (stopped) return;
      tries += 1;
      try {
        const { result } = await confirm({ data: payload });
        await refetch();
        if (result === "paid" || result === "already_paid" || result === "amount_mismatch") {
          stopped = true;
        }
      } catch {
        /* tenta de novo */
      }
      if (!stopped && tries < 30) setTimeout(() => void attempt(), 6000);
      else setConfirming(false);
    };
    void attempt();
  }, [
    order?.status,
    search.slug,
    search.transaction_nsu,
    search.receipt_url,
    id,
    confirm,
    refetch,
  ]);

  // Voltou da InfinitePay pelo "voltar": destrava o botão "Abrindo pagamento...".
  useEffect(() => {
    const reset = () => setCreatingPayment(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  async function payNow() {
    if (!order || creatingPayment) return;
    setCreatingPayment(true);
    try {
      const { url } = await openCheckout({ data: { id: order.id } });
      window.location.href = url;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível abrir o pagamento.");
      setCreatingPayment(false);
    }
  }

  async function copyPixCode() {
    if (!order?.pix_copy_paste) return;
    try {
      await navigator.clipboard.writeText(order.pix_copy_paste);
      toast.success("Código Pix copiado.");
    } catch {
      toast.error("Não foi possível copiar o código Pix.");
    }
  }

  async function shareTicket() {
    if (!ticketPdfUrl || !order) return;
    try {
      const blob = await (await fetch(ticketPdfUrl)).blob();
      const file = new File([blob], `ingresso-skull-${order.id.slice(0, 8)}.pdf`, {
        type: "application/pdf",
      });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: "Ingresso Skull",
          text: `Meu ingresso ${order.event_title}`,
        });
        return;
      }
      if (navigator.share) {
        await navigator.share({
          title: "Ingresso Skull",
          text: `Meu ingresso ${order.event_title}`,
          url: window.location.href,
        });
        return;
      }
      window.open(
        `https://wa.me/?text=${encodeURIComponent(`Meu ingresso ${order.event_title}: ${window.location.href}`)}`,
        "_blank",
        "noopener,noreferrer",
      );
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      toast.error("Não foi possível compartilhar o ingresso.");
    }
  }

  function shareOnWhatsApp() {
    if (!order) return;
    const message = `Meu ingresso ${order.event_title}: ${window.location.href}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-md px-4 pb-20 pt-28">
        {isLoading && (
          <div
            className="space-y-4 rounded-2xl border bg-card p-6"
            aria-label="Carregando ingresso"
          >
            <Skeleton className="mx-auto h-4 w-1/3" />
            <Skeleton className="mx-auto h-8 w-2/3" />
            <Skeleton className="mx-auto h-48 w-48" />
            <Skeleton className="h-11 w-full rounded-full" />
          </div>
        )}
        {order?.status === "pending" && confirming && (
          <div className="mb-6">
            <BrandLoader
              title="Confirmando pagamento"
              detail="Conferindo com a InfinitePay. Leva alguns segundos; não feche esta página."
            />
          </div>
        )}
        {!isLoading && !order && (
          <div className="space-y-4 text-center">
            <p className="font-bold">Este pedido não existe mais.</p>
            <p className="text-sm text-muted-foreground">
              Pedidos que não foram pagos em até 30 minutos são cancelados sozinhos. Se você pagou e
              o ingresso não apareceu, fale com a Skull no WhatsApp.
            </p>
            <a
              href="/ingressos#comprar"
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-primary px-6 font-bold text-primary-foreground"
            >
              Montar um novo pedido
            </a>
          </div>
        )}
        {order && (
          <div className="rounded-2xl border bg-card p-6 text-center shadow-gold">
            {order.status !== "paid" && (
              <>
                <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
                  Skull Lounge & Nightclub
                </p>
                <h1 className="mt-1 text-2xl font-bold text-gold">{describeOrder(order)}</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  {order.full_name} · {order.quantity} pessoa(s) · {formatBRL(order.amount_cents)}
                </p>
                <div className="my-6 border-t-2 border-dashed" />
              </>
            )}
            {order.status === "pending" && !order.pix_copy_paste && !confirming && (
              <div className="space-y-3">
                <p className="font-bold">
                  {confirming || search.transaction_nsu
                    ? "Confirmando seu pagamento..."
                    : "Aguardando pagamento"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {search.transaction_nsu
                    ? confirming
                      ? "Isso leva alguns segundos. A página atualiza sozinha quando o QR Code for liberado."
                      : "Recebemos o retorno do seu pagamento, mas a confirmação ainda não chegou. Não pague de novo: fale com a Skull e a gente libera o seu ingresso."
                    : "Seu pedido está reservado por 30 minutos. Pague com Pix ou cartão pela InfinitePay e o ingresso aparece aqui. Sem pagamento, ele é cancelado sozinho."}
                </p>
                {search.transaction_nsu ? (
                  !confirming && (
                    <a
                      href={whatsappLink(
                        "64999332113",
                        `Paguei o pedido ${order.id.slice(0, 8)} (${formatBRL(order.amount_cents)}) e o ingresso não liberou.`,
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#1f9d55] px-4 font-bold text-white"
                    >
                      Falar com a Skull no WhatsApp
                    </a>
                  )
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={creatingPayment}
                      onClick={() => void payNow()}
                      className="min-h-12 w-full rounded-full bg-primary px-4 font-bold text-primary-foreground disabled:opacity-60"
                    >
                      {creatingPayment
                        ? "Abrindo pagamento..."
                        : `Pagar ${formatBRL(order.amount_cents)}`}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (
                          !window.confirm(
                            "Cancelar este pedido? Você pode montar outro em seguida.",
                          )
                        )
                          return;
                        try {
                          await cancelMine({ data: { id: order.id } });
                          window.location.assign("/ingressos#comprar");
                        } catch (error) {
                          toast.error(
                            error instanceof Error ? error.message : "Não foi possível cancelar.",
                          );
                        }
                      }}
                      className="min-h-11 w-full rounded-full border px-4 text-sm text-muted-foreground"
                    >
                      Cancelar pedido
                    </button>
                  </>
                )}
              </div>
            )}
            {order.status === "pending" && order.pix_copy_paste && (
              <div className="space-y-3">
                <p className="font-bold">Aguardando pagamento</p>
                {order.pix_qr_code_base64 && (
                  <img
                    src={order.pix_qr_code_base64}
                    alt="QR Code Pix para pagamento"
                    className="mx-auto max-h-64 rounded-xl bg-white p-2"
                  />
                )}
                <p className="text-sm text-muted-foreground">
                  Escaneie o QR Code ou copie o código Pix abaixo. Seu ingresso será liberado
                  automaticamente após a confirmação.
                </p>
                <textarea
                  readOnly
                  aria-label="Código Pix copia e cola"
                  value={order.pix_copy_paste}
                  className="min-h-24 w-full resize-none break-all rounded-lg border bg-background p-3 text-left text-xs"
                />
                <button
                  type="button"
                  onClick={() => void copyPixCode()}
                  className="min-h-11 w-full rounded-full border border-primary px-4 text-sm font-bold text-primary"
                >
                  Copiar código Pix
                </button>
              </div>
            )}
            {order.status === "cancelled" && (
              <p className="font-bold text-destructive">Pagamento não aprovado.</p>
            )}
            {order.status === "paid" && (
              <div className="space-y-4">
                <p className="font-bold text-success">
                  {order.used_at ? "Ingresso já utilizado" : "Pagamento confirmado!"}
                </p>
                <p className="text-sm text-muted-foreground">
                  Seu ingresso completo está pronto. Apresente o QR Code abaixo na entrada; o pedido
                  inteiro entra junto.
                </p>
                {qr && order.qr_token && (
                  <div className="overflow-hidden rounded-xl border border-primary/40 bg-[#0f0f14] text-left text-[#f5f1e6]">
                    <div className="grid grid-cols-[minmax(0,1fr)_128px]">
                      <div className="flex min-w-0 flex-col justify-between gap-5 p-4 sm:p-5">
                        <div className="flex items-center gap-3">
                          <img
                            src="/assets/skull-mark.png"
                            alt=""
                            className="h-11 w-11 rounded-full object-cover"
                          />
                          <div>
                            <p className="font-display text-xs font-bold tracking-wider text-gold sm:text-sm">
                              SKULL LOUNGE
                            </p>
                            <p className="text-[9px] uppercase tracking-[0.18em] text-white/60 sm:text-[10px]">
                              & Nightclub · Ingresso oficial
                            </p>
                          </div>
                        </div>
                        <div className="min-w-0">
                          <h1 className="truncate font-display text-xl font-bold text-gold sm:text-2xl">
                            {order.event_title}
                          </h1>
                          <p className="mt-1 truncate text-sm font-bold">{order.full_name}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
                          <div>
                            <p className="text-[9px] uppercase text-white/50">Data</p>
                            <p className="truncate">
                              {order.event_date
                                ? formatDateParts(order.event_date).long
                                : "A anunciar"}
                            </p>
                          </div>
                          <div>
                            <p className="text-[9px] uppercase text-white/50">Horário</p>
                            <p className="truncate">
                              {[order.event_time, order.event_end_time]
                                .filter(Boolean)
                                .join(" - ") || "A anunciar"}
                            </p>
                          </div>
                          <div>
                            <p className="text-[9px] uppercase text-white/50">Ingresso</p>
                            <p className="truncate">{describeOrder(order)}</p>
                          </div>
                          <div>
                            <p className="text-[9px] uppercase text-white/50">Valor</p>
                            <p>{formatBRL(order.amount_cents)}</p>
                          </div>
                        </div>
                        <p className="line-clamp-2 text-[10px] text-white/60">
                          {[order.event_venue, order.event_address, order.event_city]
                            .filter(Boolean)
                            .join(" · ") || "Local a anunciar"}
                        </p>
                      </div>
                      <div className="flex flex-col items-center justify-center gap-2 border-l border-dashed border-white/40 bg-white/[0.03] p-2">
                        <img
                          src={qr}
                          alt="QR Code do ingresso para check-in"
                          className="w-full rounded bg-white p-1"
                        />
                        <p className="break-all text-center font-mono text-[8px] text-gold">
                          {order.qr_token}
                        </p>
                        <p className="text-center text-[8px] leading-tight text-white/60">
                          Apresente este QR na entrada
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                <div className="grid gap-2 sm:grid-cols-2">
                  {ticketPdfUrl ? (
                    <a
                      href={ticketPdfUrl}
                      download={`ingresso-skull-${order.id.slice(0, 8)}.pdf`}
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-gold px-4 text-sm font-bold text-primary-foreground"
                    >
                      <Download className="h-4 w-4" /> Baixar ingresso em PDF
                    </a>
                  ) : (
                    <p className="inline-flex min-h-11 items-center justify-center rounded-full border px-4 text-sm text-muted-foreground">
                      {generatingPdf ? "Preparando ingresso em PDF..." : "Preparando ingresso..."}
                    </p>
                  )}
                  {ticketPdfUrl && (
                    <button
                      onClick={() => void shareTicket()}
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-4 text-sm font-bold"
                    >
                      <Share2 className="h-4 w-4" /> Compartilhar PDF
                    </button>
                  )}
                  <button
                    onClick={shareOnWhatsApp}
                    className="text-sm font-bold text-primary sm:col-span-2"
                  >
                    Enviar link pelo WhatsApp
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
