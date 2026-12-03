import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { EventMapSection } from "@/components/EventMapSection";
import { BlurFade } from "@/components/fx";
import { PublicExpansion, SkullFooter } from "@/components/PublicExpansion";
import { TicketStub } from "@/components/TicketStub";
import { VenueGallery } from "@/components/VenueGallery";
import { EventDetails, EventFaq } from "@/components/EventDetails";
import { publicContentOptions } from "@/lib/content-query";
import {
  eventOptions,
  ticketTypesOptions,
  useEvent,
  useTicketTypes,
  type PublicEvent,
} from "@/lib/use-event";
import { formatDateParts } from "@/lib/dates";
import { allowedFor, formatBRL, type TicketCategory } from "@/lib/tickets";
import { useMe } from "@/lib/use-me";

const SITE = "https://skullingresso.vercel.app";

export const Route = createFileRoute("/")({
  // Página pública igual para todos: o CDN do Vercel guarda 10 s e serve a cópia em picos.
  // O navegador não guarda (max-age=0); preço e vendas são sempre conferidos no checkout.
  headers: () => ({
    "Cache-Control": "public, max-age=0, s-maxage=10, stale-while-revalidate=60",
  }),
  head: () => ({
    meta: [
      { title: "SKULL LOUNGE | Ingressos" },
      {
        name: "description",
        content:
          "Ingressos da SKULL LOUNGE. Compre online com Pix ou cartão e receba o QR Code na hora.",
      },
      { name: "robots", content: "index,follow" },
      { name: "theme-color", content: "#1b1714" },
      { property: "og:title", content: "SKULL LOUNGE" },
      {
        property: "og:description",
        content: "Garanta o seu ingresso online, com QR Code na hora.",
      },
      { property: "og:locale", content: "pt_BR" },
      { property: "og:site_name", content: "Skull Lounge & Nightclub" },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE}/` },
      { property: "og:image", content: `${SITE}/assets/skull-logo.png` },
      { name: "twitter:title", content: "SKULL LOUNGE" },
      { name: "twitter:image", content: `${SITE}/assets/skull-logo.png` },
    ],
    links: [{ rel: "canonical", href: `${SITE}/` }],
  }),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(publicContentOptions),
      context.queryClient.ensureQueryData(eventOptions),
      context.queryClient.ensureQueryData(ticketTypesOptions),
    ]),
  component: Index,
});

function Index() {
  const ev = useEvent();
  const { data: allCategories = [] } = useTicketTypes();
  const { data: me } = useMe();
  const categories = allCategories.filter(allowedFor(me?.gender));
  const { data: content } = useSuspenseQuery(publicContentOptions);

  return (
    <div className="min-h-screen">
      <div aria-hidden="true" className="grain" />
      <SiteHeader />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero ev={ev} categories={categories} />
        <VenueGallery photos={content.venue} venue={ev.venue} />
        <EventDetails ev={ev} />
        <EventMapSection event={ev} />
        <EventFaq ev={ev} />
        <FinalCall ev={ev} categories={categories} />
        <PublicExpansion />
      </main>
      <SkullFooter />
    </div>
  );
}

function priceLine(categories: TicketCategory[]) {
  return categories
    .map(
      (c) =>
        `${c.name.replace(/^Ingresso\s+/i, "")} ${c.price_cents ? formatBRL(c.price_cents).replace(",00", "") : "free"}`,
    )
    .join(" · ");
}

function TitleLines({ title }: { title: string }) {
  const [first, ...rest] = title.trim().split(/\s+/);
  return (
    <>
      <span className="block text-ivory">{first}</span>
      {rest.length > 0 && <span className="block text-primary">{rest.join(" ")}</span>}
    </>
  );
}

function MetaRow({ ev }: { ev: PublicEvent }) {
  const date = formatDateParts(ev.date).long;
  const parts = [
    date,
    ev.time ? `${ev.time}${ev.endTime ? ` às ${ev.endTime}` : ""}` : "",
    ev.city,
  ].filter(Boolean);
  return (
    <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm font-medium text-ivory/85 md:text-base">
      {parts.map((part, i) => (
        <span key={part} className="flex items-baseline gap-4 first-letter:uppercase">
          {i > 0 && (
            <span
              aria-hidden="true"
              className="h-1 w-1 translate-y-[-0.2em] rounded-full bg-primary"
            />
          )}
          {part}
        </span>
      ))}
    </p>
  );
}

function Hero({ ev, categories }: { ev: PublicEvent; categories: TicketCategory[] }) {
  const reduce = useReducedMotion();
  // O servidor não sabe a preferência do visitante: renderiza a versão animada e, depois de
  // montar, troca para a estática se o visitante pediu menos movimento.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (mounted && reduce) return <StaticHero ev={ev} categories={categories} />;
  return <ScrollHero ev={ev} categories={categories} />;
}

function ScrollHero({ ev, categories }: { ev: PublicEvent; categories: TicketCategory[] }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: rawProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  // A mola segura o avanço: a animação acompanha o dedo com peso, em vez de pular de quadro.
  const scrollYProgress = useSpring(rawProgress, { stiffness: 70, damping: 24, mass: 0.9 });

  return (
    <section ref={ref} aria-label={ev.title} className="relative h-[340svh] md:h-[240svh]">
      <div className="sticky top-0 h-svh overflow-hidden">
        <HeroImage src={ev.cover} progress={scrollYProgress} />
        <TitleBeat ev={ev} categories={categories} progress={scrollYProgress} />
        <Caption progress={scrollYProgress} range={[0.3, 0.38, 0.5, 0.56]}>
          A Skull não tem festa toda semana.
        </Caption>
        <Caption progress={scrollYProgress} range={[0.54, 0.6, 0.7, 0.76]}>
          Quando anuncia, é porque vale.
        </Caption>
        <TicketsBeat ev={ev} categories={categories} progress={scrollYProgress} />
      </div>
    </section>
  );
}

function HeroImage({ src, progress }: { src: string; progress: MotionValue<number> }) {
  const scale = useTransform(progress, [0, 1], [1.02, 1.22]);
  const shade = useTransform(progress, [0, 0.35, 0.8, 1], [0.35, 0.55, 0.75, 0.82]);
  return (
    <>
      <motion.img
        src={src}
        alt=""
        aria-hidden="true"
        fetchPriority="high"
        style={{ scale }}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <motion.div
        aria-hidden="true"
        style={{ opacity: shade }}
        className="absolute inset-0 bg-background"
      />
      <div aria-hidden="true" className="bg-hero-fade absolute inset-x-0 bottom-0 h-1/2" />
    </>
  );
}

function TitleBeat({
  ev,
  categories,
  progress,
}: {
  ev: PublicEvent;
  categories: TicketCategory[];
  progress: MotionValue<number>;
}) {
  const opacity = useTransform(progress, [0, 0.22, 0.32], [1, 1, 0]);
  const y = useTransform(progress, [0, 0.32], [0, -80]);
  const pointerEvents = useTransform(progress, (p) => (p < 0.26 ? "auto" : "none"));
  return (
    <motion.div
      style={{ opacity, y, pointerEvents }}
      className="absolute inset-x-0 bottom-0 mx-auto max-w-6xl px-5 pb-14 md:pb-20"
    >
      <h1 className="mt-4 text-[clamp(3.5rem,min(23vw,21svh),16rem)] font-black uppercase leading-[0.86] tracking-tight">
        <TitleLines title={ev.title} />
      </h1>
      {ev.subtitle && (
        <p className="mt-5 font-display text-2xl text-ivory md:text-3xl">{ev.subtitle}</p>
      )}
      <div className="mt-6">
        <MetaRow ev={ev} />
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Link
          to="/ingressos"
          hash="comprar"
          className="inline-flex h-14 items-center gap-2 rounded-full bg-primary px-8 font-bold text-primary-foreground transition hover:brightness-110"
        >
          Garantir meu ingresso <ArrowRight className="h-4 w-4" />
        </Link>
        {categories.length > 0 && <p className="text-sm text-ivory/80">{priceLine(categories)}</p>}
      </div>
      <ArrowDown aria-hidden="true" className="mt-10 h-5 w-5 animate-bounce text-primary/70" />
    </motion.div>
  );
}

function Caption({
  progress,
  range,
  children,
}: {
  progress: MotionValue<number>;
  range: [number, number, number, number];
  children: React.ReactNode;
}) {
  const opacity = useTransform(progress, range, [0, 1, 1, 0]);
  const y = useTransform(progress, [range[0], range[3]], [40, -40]);
  return (
    <motion.p
      style={{ opacity, y }}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-1/2 mx-auto max-w-6xl -translate-y-1/2 px-5 font-display text-[clamp(2.2rem,7vw,5.5rem)] font-bold leading-[1.02] text-ivory"
    >
      <span className="block max-w-[14ch]">{children}</span>
    </motion.p>
  );
}

function TicketsBeat({
  ev,
  categories,
  progress,
}: {
  ev: PublicEvent;
  categories: TicketCategory[];
  progress: MotionValue<number>;
}) {
  const opacity = useTransform(progress, [0.74, 0.84], [0, 1]);
  const y = useTransform(progress, [0.74, 0.9], [90, 0]);
  const pointerEvents = useTransform(progress, (p) => (p > 0.8 ? "auto" : "none"));
  return (
    <motion.div
      style={{ opacity, y, pointerEvents }}
      className="absolute inset-0 mx-auto flex max-w-6xl flex-col justify-center gap-8 px-5 md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] md:items-center md:gap-12"
    >
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.35em] text-primary">Ingressos</p>
        <h2 className="mt-3 text-4xl font-bold leading-[1.02] text-ivory md:text-6xl">
          Escolha o seu.
        </h2>
        <p className="mt-4 max-w-[34ch] text-ivory/80">
          Pix ou cartão. O QR Code chega na hora e vale para o grupo todo do pedido.
        </p>
      </div>
      <TicketList ev={ev} categories={categories} />
    </motion.div>
  );
}

function TicketList({ ev, categories }: { ev: PublicEvent; categories: TicketCategory[] }) {
  if (!categories.length)
    return (
      <p className="text-ivory/80">Os ingressos abrem em breve. Fique de olho no Instagram.</p>
    );
  return (
    <div className="space-y-3">
      {categories.slice(0, 4).map((c, i) => (
        <TicketStub
          key={c.id}
          category={c}
          eventTitle={ev.title}
          disabled={!ev.salesOpen}
          className={i % 2 ? "md:translate-x-6" : undefined}
        />
      ))}
      {categories.length > 4 && (
        <Link
          to="/ingressos"
          hash="comprar"
          className="inline-block pt-2 text-sm font-bold text-primary underline-offset-4 hover:underline"
        >
          Ver todos os ingressos
        </Link>
      )}
    </div>
  );
}

function StaticHero({ ev, categories }: { ev: PublicEvent; categories: TicketCategory[] }) {
  return (
    <>
      <section aria-label={ev.title} className="relative flex min-h-svh items-end overflow-hidden">
        <img
          src={ev.cover}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-background/45" />
        <div aria-hidden="true" className="bg-hero-fade absolute inset-x-0 bottom-0 h-2/3" />
        <div className="relative mx-auto w-full max-w-6xl px-5 pb-16">
          <h1 className="mt-4 text-[clamp(3.5rem,min(23vw,21svh),16rem)] font-black uppercase leading-[0.86]">
            <TitleLines title={ev.title} />
          </h1>
          {ev.subtitle && (
            <p className="mt-5 font-display text-2xl text-ivory md:text-3xl">{ev.subtitle}</p>
          )}
          <div className="mt-6">
            <MetaRow ev={ev} />
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-3xl px-5 py-16">
        <TicketList ev={ev} categories={categories} />
      </section>
    </>
  );
}

function FinalCall({ ev, categories }: { ev: PublicEvent; categories: TicketCategory[] }) {
  return (
    <section className="relative overflow-hidden border-y bg-card">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 flex w-max items-center opacity-[0.06]"
      >
        <div className="animate-marquee flex whitespace-nowrap font-display text-[9rem] font-black uppercase leading-none text-primary md:text-[13rem]">
          <span className="px-8">
            {ev.title} · {ev.venue} ·
          </span>
          <span className="px-8">
            {ev.title} · {ev.venue} ·
          </span>
        </div>
      </div>
      <BlurFade className="relative mx-auto grid max-w-6xl gap-8 px-5 py-20 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:py-28">
        <div>
          <h2 className="text-4xl font-bold leading-[1.02] md:text-6xl">
            Chega com o QR Code
            <br />
            na mão.
          </h2>
          <p className="mt-4 max-w-[44ch] text-muted-foreground">
            {categories.length ? `${priceLine(categories)}. ` : ""}
            Pague com Pix ou cartão e receba o ingresso na hora.
          </p>
        </div>
        <Link
          to="/ingressos"
          hash="comprar"
          className="inline-flex h-14 items-center gap-2 self-start rounded-full bg-primary px-8 font-bold text-primary-foreground transition hover:brightness-110 md:self-auto"
        >
          Comprar ingresso <ArrowRight className="h-4 w-4" />
        </Link>
      </BlurFade>
    </section>
  );
}
