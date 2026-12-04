// Efeitos discretos do site. Sem brilho, sem gradiente: movimento só onde ajuda a ler.
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState, type ReactNode, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function ShimmerButton({
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex items-center justify-center rounded-full bg-primary font-bold text-primary-foreground transition hover:brightness-110 active:scale-[0.98] disabled:opacity-40",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function BorderBeam({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}

export function SpotlightCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("overflow-hidden rounded-lg border bg-card", className)}>{children}</div>
  );
}

export function TextShimmer({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={className}>{children}</span>;
}

/** Entrada única ao aparecer na tela. */
export function BlurFade({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      data-reveal
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function useCountdown(seconds: number) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    const t = setInterval(() => setLeft((v) => Math.max(0, v - 1)), 1000);
    return () => clearInterval(t);
  }, []);
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  return { left, label: `${mm}:${ss}` };
}

/**
 * Assinatura das seções: um fio dourado que se desenha quando a seção entra na tela, com a ponta
 * acesa em magenta (o LED do palco). Com movimento reduzido, aparece pronto.
 */
export function NeonRule({ className }: { className?: string }) {
  const reduce = false; // animação sempre: o Windows com efeitos desligados marca "movimento reduzido" e travava o site
  return (
    <div aria-hidden="true" className={cn("relative h-px", className)}>
      <motion.div
        initial={reduce ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: "0% 50%" }}
        className="absolute inset-0 bg-linear-to-r from-primary/80 via-primary/35 to-transparent"
      >
        <span className="absolute -top-[3px] left-0 h-[7px] w-[7px] rounded-full bg-[#FF2E7E] shadow-[0_0_12px_3px_rgb(255_46_126/70%)]" />
      </motion.div>
    </div>
  );
}

/** Abertura padrão de seção: fio neon, rótulo dourado e título na família da hero. */
export function SectionHead({
  eyebrow,
  title,
  id,
  className,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  id?: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={className}>
      <NeonRule className="mb-8 max-w-56" />
      <p className="font-display text-base font-bold uppercase tracking-[0.18em] text-primary md:text-lg">
        {eyebrow}
      </p>
      <h2 id={id} className="section-title mt-2 text-[clamp(2.6rem,6vw,4.75rem)]">
        {title}
      </h2>
      {children}
    </div>
  );
}
