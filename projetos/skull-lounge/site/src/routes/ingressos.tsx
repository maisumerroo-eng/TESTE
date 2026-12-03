import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Share2 } from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/SiteHeader";
import { EventMapSection } from "@/components/EventMapSection";
import { TicketBox } from "@/components/TicketBox";
import { VenueGallery } from "@/components/VenueGallery";
import { EventDetails, EventFaq } from "@/components/EventDetails";
import { SkullFooter } from "@/components/PublicExpansion";
import { publicContentOptions } from "@/lib/content-query";
import { formatDateParts } from "@/lib/dates";
import { eventOptions, ticketTypesOptions, useEvent } from "@/lib/use-event";

const SITE = "https://skullingresso.vercel.app";

export const Route = createFileRoute("/ingressos")({
  // Página pública igual para todos: o CDN do Vercel guarda 10 s e serve a cópia em picos.
  // O navegador não guarda (max-age=0); preço e vendas são sempre conferidos no checkout.
  headers: () => ({
    "Cache-Control": "public, max-age=0, s-maxage=10, stale-while-revalidate=60",
  }),
  head: () => ({
    meta: [
      { title: "Ingressos SKULL LOUNGE" },
      {
        name: "description",
        content: "Compre o ingresso da SKULL LOUNGE com Pix ou cartão e receba o QR Code na hora.",
      },
      { name: "robots", content: "index,follow" },
      { property: "og:title", content: "Ingressos SKULL LOUNGE" },
      { property: "og:description", content: "Pix ou cartão, QR Code na hora." },
      { property: "og:locale", content: "pt_BR" },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE}/ingressos` },
      { property: "og:image", content: `${SITE}/assets/skull-logo.png` },
    ],
    links: [{ rel: "canonical", href: `${SITE}/ingressos` }],
  }),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(publicContentOptions),
      context.queryClient.ensureQueryData(eventOptions),
      context.queryClient.ensureQueryData(ticketTypesOptions),
    ]),
  component: Ingressos,
});

function Ingressos() {
  const ev = useEvent();
  const { data: content } = useSuspenseQuery(publicContentOptions);

  async function share() {
    const data = { title: ev.title, text: `${ev.title} · ${ev.venue}`, url: window.location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success("Link copiado");
      }
    } catch {
      /* cancelado */
    }
  }

  return (
    <div className="min-h-screen pb-28 md:pb-0">
      <div aria-hidden="true" className="grain" />
      <SiteHeader cta={false} />
      <main id="main" tabIndex={-1} className="outline-none">
        <section className="relative overflow-hidden pt-20">
          <img
            src={ev.cover}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl"
          />
          <div aria-hidden="true" className="bg-hero-fade absolute inset-0" />
          <div className="relative mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-8 px-5 pb-10 pt-8 md:grid-cols-[minmax(0,1fr)_400px] md:items-end">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.35em] text-primary">
                {formatDateParts(ev.date).long}
              </p>
              <h1 className="mt-3 text-5xl font-black uppercase leading-[0.9] md:text-7xl">
                {ev.title}
              </h1>
              {ev.subtitle && (
                <p className="mt-3 font-display text-xl text-ivory md:text-2xl">{ev.subtitle}</p>
              )}
              <button
                type="button"
                onClick={() => void share()}
                className="press mt-6 inline-flex h-11 items-center gap-2 rounded-full border px-4 text-sm"
              >
                <Share2 className="h-4 w-4 text-primary" /> Mandar para a galera
              </button>
            </div>
            <img
              src={ev.cover}
              alt={ev.title}
              width={1920}
              height={1088}
              className="hidden aspect-[4/3] w-full rounded-lg object-cover md:block"
            />
          </div>
        </section>

        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-10 px-5 py-8 md:grid-cols-[minmax(0,1fr)_400px]">
          <div className="order-2 min-w-0 md:order-1">
            <EventDetails ev={ev} compact />
          </div>
          <div className="order-1 min-w-0 md:sticky md:top-20 md:order-2 md:h-fit">
            <h2 className="mb-3 font-display text-xl font-bold">Ingressos</h2>
            <TicketBox />
          </div>
        </div>
        <VenueGallery photos={content.venue} venue={ev.venue} />
        <EventMapSection event={ev} />
        <EventFaq ev={ev} />
      </main>
      <SkullFooter />
    </div>
  );
}
