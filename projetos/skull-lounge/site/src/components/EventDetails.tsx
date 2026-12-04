import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { BlurFade, NeonRule, SectionHead } from "@/components/fx";
import { splitParagraphs } from "@/lib/event";
import { formatDateParts } from "@/lib/dates";
import type { PublicEvent } from "@/lib/use-event";

/** Texto da festa em formato editorial, com a ficha técnica ao lado. */
export function EventDetails({ ev, compact }: { ev: PublicEvent; compact?: boolean }) {
  const paragraphs = splitParagraphs(ev.description);
  const facts = [
    ["Data", formatDateParts(ev.date).long],
    ["Horário", ev.time ? `${ev.time}${ev.endTime ? ` às ${ev.endTime}` : ""}` : "Em breve"],
    ["Local", ev.venue || "Em breve"],
    ["Endereço", [ev.address, ev.city].filter(Boolean).join(", ") || "Em breve"],
  ] as const;

  return (
    <section aria-labelledby="noite-title">
      <div
        className={
          compact
            ? "grid gap-10 py-4"
            : "site-x grid gap-12 py-20 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:gap-16 md:py-28"
        }
      >
        <BlurFade>
          {!compact && <NeonRule className="mb-8 max-w-56" />}
          <p className="font-display text-base font-bold uppercase tracking-[0.18em] text-primary md:text-lg">
            A noite
          </p>
          <h2 id="noite-title" className="sr-only">
            Sobre a {ev.title}
          </h2>
          <div className="mt-6 space-y-6">
            {paragraphs.map((p, i) => (
              <p
                key={p}
                className={
                  i === 0
                    ? "max-w-[22ch] font-display text-3xl font-bold leading-[1.08] tracking-[-0.01em] text-[#F6EBD3] md:text-[2.9rem]"
                    : "max-w-[60ch] leading-relaxed text-muted-foreground"
                }
              >
                {p}
              </p>
            ))}
          </div>
          {ev.highlights.length > 0 && (
            <ol className="mt-12 divide-y border-y">
              {ev.highlights.map((h, i) => (
                <li key={h} className="flex items-baseline gap-6 py-4">
                  <span className="font-display text-sm font-bold text-primary tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-lg">{h}</span>
                </li>
              ))}
            </ol>
          )}
        </BlurFade>

        <BlurFade delay={0.08} className={compact ? "" : "md:pt-12"}>
          {/* Ficha da noite no formato do ingresso da hero: borda dourada, picote e canhoto magenta. */}
          <div className="relative overflow-hidden rounded-md border border-primary/45 bg-[linear-gradient(160deg,oklch(0.2_0.02_70),oklch(0.15_0.01_70))] shadow-[0_30px_60px_-34px_rgb(0_0_0/85%)]">
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-[#FF2E7E]" />
            <dl className="divide-y divide-dashed divide-primary/25">
              {facts.map(([label, value]) => (
                <div
                  key={label}
                  className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-baseline gap-4 px-5 py-4"
                >
                  <dt className="font-display text-sm font-bold uppercase tracking-[0.14em] text-primary">
                    {label}
                  </dt>
                  <dd className="text-[#F6EBD3] first-letter:uppercase">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <p className="mt-5 text-sm leading-relaxed text-muted-foreground">{ev.policy}</p>
        </BlurFade>
      </div>
    </section>
  );
}

export function EventFaq({ ev }: { ev: PublicEvent }) {
  return (
    <section
      aria-labelledby="faq-title"
      className="site-x grid gap-10 py-20 md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] md:gap-16 md:py-28"
    >
      <SectionHead eyebrow="Antes de comprar" title="Dúvidas rápidas" id="faq-title" />
      <Accordion type="single" collapsible className="border-t border-primary/25 md:mt-16">
        {ev.faq.map((f) => (
          <AccordionItem key={f.q} value={f.q} className="border-primary/20">
            <AccordionTrigger className="py-5 text-left font-display text-xl font-bold tracking-[0.01em] text-[#F6EBD3] hover:text-primary hover:no-underline md:text-2xl">
              {f.q}
            </AccordionTrigger>
            <AccordionContent className="max-w-[60ch] text-base leading-relaxed text-muted-foreground">
              {f.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
