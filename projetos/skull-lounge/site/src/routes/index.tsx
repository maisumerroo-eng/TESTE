import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  HollowWord,
  MobileSplash,
  Ribbon,
  SkullLayer,
  StageBackdrop,
  TicketCta,
} from "@/components/hero/Stage";
import { SiteHeader } from "@/components/SiteHeader";
import { MobileBuyBar } from "@/components/MobileBuyBar";
import { EventMapSection } from "@/components/EventMapSection";
import { BlurFade, NeonRule } from "@/components/fx";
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
      <div aria-hidden="true" className="ambient-light" />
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
      <MobileBuyBar hideOn="final-title" price={fromPrice(categories)} />
    </div>
  );
}

/** Menor preço pago, para a barra do celular ("a partir de"). */
function fromPrice(categories: TicketCategory[]) {
  const paid = categories.map((c) => c.price_cents).filter((v) => v > 0);
  return paid.length ? `a partir de ${formatBRL(Math.min(...paid)).replace(",00", "")}` : undefined;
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
    <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 font-display text-lg font-semibold text-primary md:text-2xl">
      {parts.map((part, i) => (
        <span
          key={part}
          className={`flex items-baseline gap-3 ${part === ev.city ? "uppercase" : ""}`}
        >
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
  // Animação de rolagem (palco preso, caveira que entra e gira) só no computador. O celular
  // recebe uma hero leve que rola normal: a primeira tela é a mesma, então a troca não pisca.
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    setMounted(true);
    const mq = window.matchMedia("(min-width: 768px)");
    const sync = () => setDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  if (mounted && reduce) return <StaticHero ev={ev} categories={categories} />;
  if (desktop) return <ScrollHero ev={ev} categories={categories} />;
  return <MobileHero ev={ev} categories={categories} />;
}

/** Celular: mesma primeira tela, sem rolagem presa nem animação ligada ao scroll. */
function MobileHero({ ev, categories }: { ev: PublicEvent; categories: TicketCategory[] }) {
  const still = useMotionValue(0);
  // Tela de carregamento: no mínimo 2 s (a caveira do loading ri), até a 3D aparecer; no máximo 6 s.
  const [skullLoaded, setSkullLoaded] = useState(false);
  const [minDone, setMinDone] = useState(false);
  const [maxDone, setMaxDone] = useState(false);
  useEffect(() => {
    const a = window.setTimeout(() => setMinDone(true), 2000);
    const b = window.setTimeout(() => setMaxDone(true), 6000);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, []);
  const skullReady = maxDone || (minDone && skullLoaded);
  return (
    <>
      <MobileSplash title={ev.title} done={skullReady} />
      <section
        aria-label={ev.title}
        className={`relative h-svh overflow-hidden ${skullReady ? "hero-reveal" : ""}`}
      >
        {/* Entrada em camadas quando a tela de carregamento abre: palco, caveira, depois o texto. */}
        <div data-reveal="zoom" className="absolute inset-0">
          <StageBackdrop progress={still} />
          <HollowWord progress={still} />
        </div>
        <div data-reveal="rise" className="pointer-events-none absolute inset-0 [--d:180ms]">
          <SkullLayer
            progress={still}
            still
            eager
            onReady={() => setSkullLoaded(true)}
            laugh={skullReady}
          />
        </div>
        {/* Degradê só no rodapé, curto: o chão de LED magenta continua aparecendo atrás do texto. */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1/4 bg-linear-to-t from-background/80 via-background/30 to-transparent md:hidden"
        />
        {ev.subtitle && <Ribbon text={ev.subtitle} progress={still} />}
        <div className="pointer-events-none absolute inset-0">
          <TitleBeat ev={ev} categories={categories} progress={still} />
        </div>
      </section>
      <section className="site-x space-y-12 py-16">
        <p className="font-display text-[clamp(2.2rem,7vw,5.5rem)] font-bold leading-[1.02] text-ivory">
          <span className="block max-w-[14ch]">A Skull não tem festa toda semana.</span>
          <span className="mt-3 block max-w-[14ch] text-primary">
            Quando anuncia, é porque vale.
          </span>
        </p>
        <TicketsContent ev={ev} categories={categories} />
      </section>
    </>
  );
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
        <StageBackdrop progress={scrollYProgress} />
        <HollowWord progress={scrollYProgress} />
        <SkullLayer progress={scrollYProgress} />
        {/* No celular o texto fica sobre o LED do chão: um degradê escuro garante a leitura. */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-background/90 via-background/60 to-transparent md:hidden"
        />
        {ev.subtitle && <Ribbon text={ev.subtitle} progress={scrollYProgress} />}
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

function TitleBeat({
  ev,
  categories,
  progress,
}: {
  ev: PublicEvent;
  categories: TicketCategory[];
  progress: MotionValue<number>;
}) {
  const opacity = useTransform(progress, [0, 0.2, 0.3], [1, 1, 0]);
  const y = useTransform(progress, [0, 0.3], [0, -80]);
  const pointerEvents = useTransform(progress, (p) => (p < 0.24 ? "auto" : "none"));
  return (
    <motion.div
      style={{ opacity, y, pointerEvents }}
      className="absolute inset-x-0 bottom-0 px-5 pb-12 md:inset-y-0 md:flex md:flex-col md:justify-center md:px-[11vw] md:pb-0 md:pt-24 xl:px-[14.5vw]"
    >
      <div className="title-stack max-w-[40rem]">
        {ev.subtitle && (
          <p className="font-display text-xl font-bold uppercase tracking-wide text-primary md:text-3xl">
            {ev.subtitle}
          </p>
        )}
        <h1 className="mt-1 font-display text-[clamp(4rem,min(19vw,19.5svh),12rem)] font-black uppercase leading-[0.86] tracking-tight text-[#F6EBD3] [paint-order:stroke_fill] [-webkit-text-stroke:3px_#B8893A] [text-shadow:0_2px_0_#6E4E1E,0_10px_28px_rgb(0_0_0/55%)]">
          <LetterWords text={ev.title} />
        </h1>
        {/* Sombra forte: no celular a data passa por cima do LED do chão. */}
        <div className="mt-4 [text-shadow:0_1px_2px_rgb(0_0_0/95%),0_0_14px_rgb(0_0_0/85%)]">
          <MetaRow ev={ev} />
        </div>
        <div className="mt-8">
          <TicketCta />
        </div>
        {categories.length > 0 && (
          <p className="mt-4 font-display text-lg font-semibold text-primary md:text-xl">
            {priceLine(categories)}
          </p>
        )}
      </div>
    </motion.div>
  );
}

/** Título letra a letra (cada uma com seu índice), para a entrada vindo da esquerda no celular. */
function LetterWords({ text }: { text: string }) {
  let n = 0;
  return (
    <>
      <span className="sr-only">{text}</span>
      {text
        .trim()
        .split(/\s+/)
        .map((word, i) => (
          <span key={i} aria-hidden="true" className="block">
            {[...word].map((ch, j) => (
              <span
                key={j}
                className="title-letter inline-block"
                style={{ "--i": n++ } as React.CSSProperties}
              >
                {ch}
              </span>
            ))}
          </span>
        ))}
    </>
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
      className="pointer-events-none absolute inset-x-0 top-[70%] mx-auto max-w-6xl -translate-y-1/2 px-5 md:top-1/2 font-display text-[clamp(2.2rem,7vw,5.5rem)] font-bold leading-[1.02] text-ivory"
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
      className="site-x absolute inset-0 flex flex-col justify-center gap-8 md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] md:items-center md:gap-12"
    >
      <TicketsContent ev={ev} categories={categories} />
    </motion.div>
  );
}

function TicketsContent({ ev, categories }: { ev: PublicEvent; categories: TicketCategory[] }) {
  return (
    <>
      <div>
        <NeonRule className="mb-8 max-w-56" />
        <p className="font-display text-base font-bold uppercase tracking-[0.18em] text-primary md:text-lg">
          Ingressos
        </p>
        <h2 className="section-title mt-2 text-[clamp(2.8rem,6.4vw,5.25rem)]">Escolha o seu.</h2>
        <p className="mt-4 max-w-[34ch] text-ivory/80">
          Pix ou cartão. O QR Code chega na hora e vale para o grupo todo do pedido.
        </p>
      </div>
      <TicketList ev={ev} categories={categories} />
    </>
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
          src="/assets/hero-palco.webp"
          srcSet="/assets/hero-palco-1024.webp 1024w, /assets/hero-palco.webp 1920w"
          sizes="100vw"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-[62%_50%]"
        />
        <img
          src="/assets/skull-mark-gold.png"
          alt=""
          aria-hidden="true"
          className="absolute right-[8%] top-[18%] hidden w-[min(30vw,26rem)] drop-shadow-[0_0_30px_rgba(255,46,126,0.45)] md:block"
        />
        <div aria-hidden="true" className="bg-hero-fade absolute inset-x-0 bottom-0 h-1/2" />
        <div className="relative mx-auto w-full max-w-7xl px-5 pb-16 md:px-10 lg:px-16">
          {ev.subtitle && (
            <p className="font-display text-xl font-bold uppercase text-primary md:text-3xl">
              {ev.subtitle}
            </p>
          )}
          <h1 className="mt-1 font-display text-[clamp(4rem,min(19vw,17svh),11rem)] font-black uppercase leading-[0.84] text-ivory">
            <TitleLines title={ev.title} />
          </h1>
          <div className="mt-4">
            <MetaRow ev={ev} />
          </div>
          <div className="mt-8">
            <TicketCta />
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
    <section
      aria-labelledby="final-title"
      className="relative overflow-hidden border-y border-primary/25 bg-[linear-gradient(180deg,oklch(0.17_0.012_70),oklch(0.13_0.01_60))]"
    >
      {/* Mesmo letreiro vazado da hero, correndo devagar atrás da chamada final. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 flex w-max items-center opacity-[0.13]"
      >
        <div className="animate-marquee flex whitespace-nowrap font-display text-[9rem] font-black uppercase leading-none text-transparent [-webkit-text-stroke:1.2px_var(--primary)] md:text-[13rem]">
          <span className="px-8">
            {ev.title} · {ev.venue} ·
          </span>
          <span className="px-8">
            {ev.title} · {ev.venue} ·
          </span>
        </div>
      </div>
      <BlurFade className="site-x relative grid gap-10 py-20 md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] md:items-center md:gap-16 md:py-28">
        {/* Flyer da noite: a capa enviada no painel ganha lugar de cartaz, fora da hero. */}
        <figure className="mx-auto w-full max-w-[17rem] -rotate-3 overflow-hidden rounded-md border border-primary/40 bg-background shadow-[0_30px_60px_-30px_rgb(0_0_0/80%),0_0_40px_-12px_rgb(255_46_126/35%)] transition-transform duration-500 hover:rotate-0 md:mx-0">
          <img
            src={ev.cover}
            alt={`Flyer da ${ev.title}`}
            loading="lazy"
            className="aspect-[4/5] w-full object-cover"
          />
        </figure>
        <div>
          <NeonRule className="mb-8 max-w-56" />
          <h2 id="final-title" className="section-title text-[clamp(2.8rem,6.4vw,5.25rem)]">
            Chega com o QR Code
            <br />
            na mão.
          </h2>
          <p className="mt-5 max-w-[44ch] text-lg text-muted-foreground">
            Pague com Pix ou cartão e receba o ingresso na hora.
          </p>
          <div className="mt-8">
            <TicketCta label="Comprar ingresso" />
          </div>
          {categories.length > 0 && (
            <p className="mt-4 font-display text-lg font-semibold text-primary md:text-xl">
              {priceLine(categories)}
            </p>
          )}
        </div>
      </BlurFade>
    </section>
  );
}
