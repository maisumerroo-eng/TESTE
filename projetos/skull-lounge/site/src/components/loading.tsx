import { useRouterState } from "@tanstack/react-router";
import { useEffect, useState, type ImgHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { LaughingSkull } from "@/components/LaughingSkull";

/** Bloco de silhueta com brilho passando (no lugar de "Carregando..."). */
export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn("skeleton block", className)} />;
}

/** Barra dourada fina no topo enquanto a próxima página carrega (some se for instantâneo). */
export function RouteProgress() {
  const loading = useRouterState({ select: (s) => s.status === "pending" });
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!loading) {
      setVisible(false);
      return;
    }
    // Só aparece se demorar mais que 120 ms: navegação rápida não pisca.
    const t = setTimeout(() => setVisible(true), 120);
    return () => clearTimeout(t);
  }, [loading]);
  if (!visible) return null;
  return (
    <div
      role="progressbar"
      aria-label="Carregando página"
      className="pointer-events-none fixed inset-x-0 top-0 z-[80] h-0.5 overflow-hidden bg-primary/15"
    >
      <div className="animate-route-progress h-full w-2/5 bg-primary" />
    </div>
  );
}

/**
 * Imagem que entra do desfocado para o nítido quando termina de carregar ("blur-up").
 * O fundo do lugar já aparece em silhueta, então nada "pula" na tela.
 */
export function FadeImage({ className, onLoad, ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  const [loaded, setLoaded] = useState(false);
  return (
    <img
      {...props}
      ref={(el) => {
        // Imagem já em cache: marca como carregada na hora.
        if (el?.complete && el.naturalWidth > 0 && !loaded) setLoaded(true);
      }}
      onLoad={(e) => {
        setLoaded(true);
        onLoad?.(e);
      }}
      className={cn(
        "transition-[opacity,filter,transform] duration-700 ease-out",
        loaded ? "opacity-100 blur-0" : "scale-[1.03] opacity-0 blur-md",
        className,
      )}
    />
  );
}

/**
 * Tela de espera da marca: caveira dourada rindo dentro de um anel que gira.
 * classic: a caveira antiga, parada e respirando (usada no checkout).
 */
export function BrandLoader({
  title,
  detail,
  fullscreen,
  classic,
}: {
  title: string;
  detail?: string;
  fullscreen?: boolean;
  classic?: boolean;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-6 text-center",
        fullscreen && "fixed inset-0 z-[90] bg-background/95 px-6 backdrop-blur-sm",
      )}
    >
      <span className="relative grid h-24 w-24 place-items-center">
        <span
          aria-hidden="true"
          className="animate-brand-orbit absolute inset-0 rounded-full border-2 border-primary/15 border-t-primary"
        />
        {classic ? (
          <img
            src="/assets/skull-mark-gold.png"
            alt=""
            aria-hidden="true"
            className="animate-brand-breathe h-12 w-auto"
          />
        ) : (
          <LaughingSkull className="h-14 w-auto text-primary [filter:drop-shadow(0_0_6px_rgb(232_184_96/45%))]" />
        )}
      </span>
      <div className="space-y-1">
        <p className="font-display text-2xl font-black uppercase tracking-wide">{title}</p>
        {detail && <p className="max-w-[32ch] text-sm text-muted-foreground">{detail}</p>}
      </div>
    </div>
  );
}
