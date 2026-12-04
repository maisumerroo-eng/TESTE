// Peças da hero fixa (board hero-A): palco do terraço, "SKULL" vazado, faixa diagonal,
// caveira 3D e o ingresso dourado com canhoto magenta.
import { lazy, Suspense, useEffect, useState, type MouseEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { motion, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { BrandLoader } from "@/components/loading";

const SkullScene = lazy(() => import("./SkullScene"));

export function StageBackdrop({ progress }: { progress: MotionValue<number> }) {
  const scale = useTransform(progress, [0, 1], [1.04, 1.18]);
  const shade = useTransform(progress, [0, 0.3, 0.8, 1], [0, 0.25, 0.6, 0.72]);
  return (
    <>
      <motion.img
        src="/assets/hero-palco.webp"
        srcSet="/assets/hero-palco-1024.webp 1024w, /assets/hero-palco.webp 1920w"
        sizes="100vw"
        alt=""
        aria-hidden="true"
        fetchPriority="high"
        style={{ scale }}
        className="absolute inset-0 h-full w-full object-cover object-[62%_50%] will-change-transform"
      />
      <motion.div
        aria-hidden="true"
        style={{ opacity: shade }}
        className="absolute inset-0 bg-background"
      />
    </>
  );
}

/** "SKULL" gigante vazado atrás da caveira; desliza devagar no sentido contrário do scroll. */
export function HollowWord({ progress }: { progress: MotionValue<number> }) {
  const x = useTransform(progress, [0, 1], ["0%", "-12%"]);
  const opacity = useTransform(progress, [0, 0.3, 0.5], [0.55, 0.55, 0.15]);
  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 1000 300"
      preserveAspectRatio="xMinYMid meet"
      style={{ x, opacity }}
      className="pointer-events-none absolute left-[1%] top-[13%] will-change-transform h-[50%] w-[115%] md:top-[11%] md:h-[60%]"
    >
      <text
        x="0"
        y="262"
        textLength="1000"
        lengthAdjust="spacingAndGlyphs"
        fill="none"
        stroke="var(--primary)"
        strokeWidth="1.6"
        className="font-display"
        style={{ fontSize: 330, fontWeight: 900 }}
      >
        SKULL
      </text>
    </motion.svg>
  );
}

/** Faixa diagonal no canto inferior esquerdo com o nome da edição repetido. */
export function Ribbon({ text, progress }: { text: string; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, [0, 0.2, 0.3], [1, 1, 0]);
  const words = Array.from({ length: 10 }, () => text.toUpperCase()).join("  •  ");
  return (
    <motion.div
      aria-hidden="true"
      style={{ opacity }}
      className="pointer-events-none absolute -left-24 bottom-3 hidden w-[44rem] rotate-[24deg] overflow-hidden border-y border-primary/70 bg-background/90 py-1.5 md:block"
    >
      <div className="animate-marquee flex w-max whitespace-nowrap font-display text-lg font-bold tracking-wide text-primary [animation-duration:40s]">
        <span className="px-3">{words}</span>
        <span className="px-3">{words}</span>
      </div>
    </motion.div>
  );
}

/**
 * Caveira 3D, só no navegador (three.js fica fora do pacote inicial).
 * eager: carrega já (o celular mostra a tela de carregamento enquanto isso); sem eager espera
 * a página carregar e o navegador ficar ocioso.
 */
export function SkullLayer({
  progress,
  still,
  eager,
  onReady,
  laugh,
}: {
  progress: MotionValue<number>;
  still?: boolean;
  eager?: boolean;
  onReady?: () => void;
  laugh?: boolean;
}) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (eager) return setReady(true);
    let idle = 0;
    const start = () => {
      const ric = window.requestIdleCallback;
      idle = ric
        ? ric(() => setReady(true), { timeout: 2500 })
        : window.setTimeout(() => setReady(true), 300);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      window.clearTimeout(idle);
    };
  }, [eager]);
  if (!ready) return null;
  return (
    <Suspense fallback={null}>
      <SkullScene
        progress={progress}
        still={!!still}
        onReady={onReady}
        laugh={!!laugh}
        className="pointer-events-none absolute inset-0 [transform:translateZ(0)]"
      />
    </Suspense>
  );
}

/** Tela de carregamento do celular: fica no mínimo 2 s e some quando a caveira aparece (6 s no máximo). */
export function MobileSplash({ title, done }: { title: string; done: boolean }) {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = window.setTimeout(() => setGone(true), 900);
    return () => window.clearTimeout(t);
  }, [done]);
  if (gone) return null;
  // Saída: a tela fecha num círculo que encolhe até a caveira do logo (íris), revelando a hero.
  return (
    <div
      className={`animate-splash-failsafe fixed inset-0 z-[95] grid place-items-center bg-background transition-[clip-path] duration-[850ms] ease-[cubic-bezier(0.65,0,0.35,1)] [clip-path:circle(150%_at_50%_45%)] md:hidden ${done ? "pointer-events-none [clip-path:circle(0%_at_50%_45%)]" : ""}`}
    >
      <div
        className={`transition-[opacity,transform] duration-500 ease-out ${done ? "scale-75 opacity-0" : ""}`}
      >
        <BrandLoader title={title} detail="Acendendo a caveira..." />
      </div>
    </div>
  );
}

const NOTCH_BODY =
  "radial-gradient(circle at 0 50%, transparent 10px, #000 10.5px) left / 51% 100% no-repeat, radial-gradient(circle at 100% 50%, transparent 7px, #000 7.5px) right / 51% 100% no-repeat";
const NOTCH_STUB =
  "radial-gradient(circle at 0 50%, transparent 7px, #000 7.5px) left / 51% 100% no-repeat, radial-gradient(circle at 100% 50%, transparent 10px, #000 10.5px) right / 51% 100% no-repeat";

/**
 * Ingresso dourado com canhoto magenta. Ao tocar, o canhoto rasga e cai antes de ir para o
 * checkout (com movimento reduzido, vai direto).
 */
export function TicketCta({ label = "Garantir meu ingresso" }: { label?: string }) {
  const navigate = useNavigate();
  const reduce = false; // animação sempre: o Windows com efeitos desligados marca "movimento reduzido" e travava o site
  const [torn, setTorn] = useState(false);

  const go = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    if (reduce) return void navigate({ to: "/ingressos", hash: "comprar" });
    setTorn(true);
    window.setTimeout(() => navigate({ to: "/ingressos", hash: "comprar" }), 420);
  };

  return (
    <a
      href="/ingressos#comprar"
      onClick={go}
      className="group relative inline-flex h-16 items-stretch drop-shadow-[0_18px_30px_rgba(0,0,0,0.55)] focus-visible:outline-none md:h-[5.25rem]"
    >
      <span
        style={{ mask: NOTCH_BODY, WebkitMask: NOTCH_BODY }}
        className="relative flex items-center bg-[linear-gradient(105deg,#9c7432_0%,#e9c878_22%,#c99a45_48%,#f3d98f_70%,#b58738_100%)] pl-8 pr-6 font-display text-xl font-bold text-[#1b1206] transition-[filter] group-hover:brightness-110 group-focus-visible:brightness-110 md:pl-11 md:pr-9 md:text-[1.75rem]"
      >
        {label}
        <span
          aria-hidden="true"
          className="absolute inset-y-2 right-0 border-r-2 border-dashed border-[#1b1206]/45"
        />
      </span>
      <motion.span
        aria-hidden="true"
        animate={
          torn ? { rotate: 24, y: 46, x: 10, opacity: 0 } : { rotate: 0, y: 0, x: 0, opacity: 1 }
        }
        transition={{ type: "spring", stiffness: 260, damping: 18 }}
        style={{ mask: NOTCH_STUB, WebkitMask: NOTCH_STUB, transformOrigin: "0% 0%" }}
        className="flex w-16 items-center justify-center bg-[#FF2E7E] text-white transition-[filter] group-hover:brightness-110 md:w-24"
      >
        <ArrowUpRight className="h-6 w-6 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </motion.span>
      <span className="pointer-events-none absolute -inset-1 rounded-sm ring-2 ring-transparent group-focus-visible:ring-ivory" />
    </a>
  );
}
