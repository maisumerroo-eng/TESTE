import { Link } from "@tanstack/react-router";
import { formatBRL, type TicketCategory } from "@/lib/tickets";
import { cn } from "@/lib/utils";

const toneText = {
  male: "text-[oklch(0.42_0.12_245)]",
  female: "text-[oklch(0.5_0.16_355)]",
  neutral: "text-[oklch(0.45_0.09_70)]",
} as const;

/** Um ingresso de papel: nome e preço à esquerda, canhoto picotado com a ação à direita. */
export function TicketStub({
  category,
  eventTitle,
  disabled,
  className,
}: {
  category: TicketCategory;
  eventTitle: string;
  disabled?: boolean | undefined;
  className?: string | undefined;
}) {
  const free = category.price_cents === 0;
  return (
    <article
      className={cn(
        "ticket-stub grid grid-cols-[minmax(0,1fr)_auto] rounded-md shadow-[0_24px_50px_-28px_oklch(0_0_0/80%)]",
        className,
      )}
    >
      <div className="min-w-0 px-6 py-5">
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-60">{eventTitle}</p>
        <h3 className="mt-1 font-display text-xl font-bold leading-tight">{category.name}</h3>
        {category.description && <p className="mt-1 text-sm opacity-70">{category.description}</p>}
      </div>
      <div className="relative flex flex-col items-center justify-center gap-2 px-5 py-5 text-center sm:px-7">
        <span aria-hidden="true" className="perforation absolute inset-y-3 left-0 opacity-40" />
        <p className={cn("font-display text-3xl font-black leading-none", toneText[category.tone])}>
          {free ? "Free" : formatBRL(category.price_cents).replace(",00", "")}
        </p>
        {disabled ? (
          <span className="text-xs font-bold uppercase opacity-60">Esgotado</span>
        ) : (
          <Link
            to="/checkout"
            search={{ itens: `${category.id}:1` }}
            className="press inline-flex h-11 items-center rounded-full bg-[oklch(0.18_0.01_70)] px-4 text-xs font-bold uppercase tracking-wider text-ivory transition hover:bg-[oklch(0.28_0.02_70)]"
            aria-label={`Comprar ${category.name}`}
          >
            {free ? "Garantir" : "Comprar"}
          </Link>
        )}
      </div>
    </article>
  );
}
