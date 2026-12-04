import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import {
  MAX_PER_ORDER,
  cartCount,
  cartTotal,
  formatBRL,
  serializeCart,
  allowedFor,
  type TicketCategory,
} from "@/lib/tickets";
import { formatDateParts } from "@/lib/dates";
import { useEvent, useTicketTypes } from "@/lib/use-event";
import { useMe } from "@/lib/use-me";
import { cn } from "@/lib/utils";
import { BrandLoader, FadeImage, Skeleton } from "@/components/loading";

export const toneBar = { male: "bg-male", female: "bg-female", neutral: "bg-primary" } as const;

export function TicketBox() {
  const navigate = useNavigate();
  const ev = useEvent();
  const { data: allCategories = [], isPending, error } = useTicketTypes();
  const { data: me } = useMe();
  // Logado: só os ingressos do sexo da conta (e os para todos).
  const categories = allCategories.filter(allowedFor(me?.gender));
  const [qty, setQty] = useState<Record<string, number>>({});
  const items = categories
    .filter((c) => (qty[c.id] ?? 0) > 0)
    .map((c) => ({ type: c.id, qty: qty[c.id] ?? 0 }));
  const count = cartCount(items);
  const total = cartTotal(items, categories);
  const p = formatDateParts(ev.date);

  const change = (category: TicketCategory, delta: number) =>
    setQty((q) => {
      if (delta > 0 && count >= MAX_PER_ORDER) return q;
      return { ...q, [category.id]: Math.max(0, (q[category.id] ?? 0) + delta) };
    });

  const go = () =>
    count > 0 && navigate({ to: "/checkout", search: { itens: serializeCart(items) } });
  const summary = items
    .map((i) => `${i.qty}x ${categories.find((c) => c.id === i.type)?.name ?? ""}`)
    .join(", ");

  return (
    <>
      <div id="comprar" className="min-w-0 scroll-mt-24 overflow-hidden rounded-lg border bg-card">
        <div className="flex items-baseline justify-between gap-4 border-b px-5 py-4">
          <p className="font-display text-lg font-bold first-letter:uppercase">{p.long}</p>
          <p className="text-sm text-muted-foreground">
            {ev.time ? `${ev.time}${ev.endTime ? ` às ${ev.endTime}` : ""}` : "Horário em breve"}
          </p>
        </div>

        {!ev.salesOpen && (
          <p className="border-b bg-secondary/60 px-5 py-4 text-sm">
            As vendas online desta festa estão encerradas. Fale com a Skull pelo WhatsApp.
          </p>
        )}
        {isPending && (
          <div className="space-y-4 p-5" aria-label="Carregando ingressos">
            {[0, 1].map((i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-2/5" />
                  <Skeleton className="h-6 w-1/4" />
                </div>
                <Skeleton className="h-11 w-28 rounded-full" />
              </div>
            ))}
          </div>
        )}
        {error && (
          <p role="alert" className="p-5 text-sm text-destructive">
            Não foi possível carregar os ingressos. Atualize a página.
          </p>
        )}
        {!isPending && !error && categories.length === 0 && (
          <p className="p-5 text-sm text-muted-foreground">Os ingressos abrem em breve.</p>
        )}

        <ul className="divide-y">
          {categories.map((category) => {
            const q = qty[category.id] ?? 0;
            return (
              <li key={category.id} className="relative flex items-center gap-4 py-5 pl-6 pr-5">
                <span
                  aria-hidden="true"
                  className={cn("absolute inset-y-5 left-0 w-1", toneBar[category.tone])}
                />
                <div className="min-w-0 flex-1">
                  <p className="break-words font-bold">{category.name}</p>
                  {category.description && (
                    <p className="mt-0.5 text-xs text-muted-foreground">{category.description}</p>
                  )}
                  <p className="mt-1 font-display text-xl font-bold text-primary">
                    {formatBRL(category.price_cents)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <button
                    type="button"
                    aria-label={`Remover ${category.name}`}
                    disabled={q === 0 || !ev.salesOpen}
                    onClick={() => change(category, -1)}
                    className="grid h-11 w-11 place-items-center rounded-full border transition disabled:opacity-30"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-5 text-center font-bold tabular-nums" aria-live="polite">
                    {q}
                  </span>
                  <button
                    type="button"
                    aria-label={`Adicionar ${category.name}`}
                    disabled={count >= MAX_PER_ORDER || !ev.salesOpen}
                    onClick={() => change(category, 1)}
                    className="grid h-11 w-11 place-items-center rounded-full border border-primary text-primary transition hover:bg-primary hover:text-primary-foreground disabled:opacity-30"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="hidden border-t p-5 md:block">
          {count > 0 && <p className="mb-2 text-xs text-muted-foreground">{summary}</p>}
          <div className="mb-4 flex items-baseline justify-between">
            <span className="text-sm text-muted-foreground">Total</span>
            <span className="font-display text-2xl font-bold text-primary">
              {count ? formatBRL(total) : "R$ 0,00"}
            </span>
          </div>
          <BuyButton disabled={!count} onClick={go} />
        </div>
        <p className="px-5 pb-5 text-xs text-muted-foreground md:pt-0">
          Até {MAX_PER_ORDER} ingressos por pedido. Pix ou cartão pela InfinitePay.
        </p>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs text-muted-foreground">
              {count ? summary : "Escolha seus ingressos"}
            </p>
            <p className="font-display text-lg font-bold text-primary">
              {count ? formatBRL(total) : "R$ 0,00"}
            </p>
          </div>
          <BuyButton disabled={!count} onClick={go} compact />
        </div>
      </div>
    </>
  );
}

function BuyButton({
  disabled,
  onClick,
  compact,
}: {
  disabled: boolean;
  onClick: () => void;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex items-center justify-center rounded-full bg-primary font-bold text-primary-foreground transition hover:brightness-110 active:scale-[0.98] disabled:opacity-40",
        compact ? "h-12 px-6 text-sm" : "h-12 w-full",
      )}
    >
      Continuar
    </button>
  );
}
