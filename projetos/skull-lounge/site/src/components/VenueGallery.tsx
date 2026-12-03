import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { FadeImage } from "@/components/loading";

export type VenuePhoto = { id: string; caption: string; image: string };

/**
 * Tour pelo local: a primeira foto grande, as outras em mosaico. Clicar abre em tela cheia com
 * setas e teclado. Sem fotos cadastradas, a seção não aparece.
 */
export function VenueGallery({ photos, venue }: { photos: VenuePhoto[]; venue: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const step = useCallback(
    (d: number) => setOpen((i) => (i === null ? i : (i + d + photos.length) % photos.length)),
    [photos.length],
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close, step]);

  if (!photos.length) return null;
  const visible = photos.slice(0, 7);
  const rest = photos.length - visible.length;
  const current = open !== null ? photos[open] : undefined;

  return (
    <section
      id="espaco"
      aria-labelledby="espaco-title"
      className="mx-auto max-w-6xl px-5 py-20 md:py-28"
    >
      <div className="mb-10 grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.35em] text-primary">O espaço</p>
          <h2 id="espaco-title" className="mt-3 text-4xl font-bold leading-[1.05] md:text-6xl">
            {venue || "Conheça o lugar"}
          </h2>
        </div>
        <p className="max-w-[38ch] text-muted-foreground">
          Dá uma volta pelo lugar antes de chegar. Toque em qualquer foto para ver em tela cheia.
        </p>
      </div>

      <ul className="grid auto-rows-[9rem] grid-cols-2 gap-2 sm:auto-rows-[11rem] md:grid-cols-4 md:gap-3">
        {visible.map((photo, index) => (
          <li
            key={photo.id}
            className={cn(index === 0 && "col-span-2 row-span-2", index === 3 && "md:row-span-2")}
          >
            <button
              type="button"
              onClick={() => setOpen(index)}
              className="group relative block h-full w-full overflow-hidden rounded-md bg-card"
              aria-label={`Ampliar foto ${index + 1}${photo.caption ? `: ${photo.caption}` : ""}`}
            >
              <FadeImage
                src={photo.image}
                alt={photo.caption || `${venue}, foto ${index + 1}`}
                loading="lazy"
                className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
              />
              {photo.caption && (
                <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent p-3 text-left text-sm font-bold text-ivory">
                  {photo.caption}
                </span>
              )}
              {index === visible.length - 1 && rest > 0 && (
                <span className="absolute inset-0 grid place-items-center bg-black/55 font-display text-2xl font-bold text-ivory">
                  +{rest}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>

      {current && open !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Foto ${open + 1} de ${photos.length}`}
          className="fixed inset-0 z-[70] flex flex-col bg-[oklch(0.1_0.005_70/96%)]"
          onClick={close}
        >
          <div className="flex items-center justify-between p-4 text-sm text-muted-foreground">
            <span className="tabular-nums">
              {open + 1} / {photos.length}
            </span>
            <button
              type="button"
              onClick={close}
              aria-label="Fechar"
              className="grid h-11 w-11 place-items-center rounded-full border text-ivory"
              autoFocus
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div
            className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-4"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              key={current.id}
              src={current.image}
              alt={current.caption || `${venue}, foto ${open + 1}`}
              className="max-h-full max-w-full rounded object-contain"
            />
            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Foto anterior"
                  className="absolute left-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-background/70 text-ivory"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Próxima foto"
                  className="absolute right-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-background/70 text-ivory"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>
          {current.caption && (
            <p className="px-4 pb-6 text-center text-ivory" onClick={(e) => e.stopPropagation()}>
              {current.caption}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
