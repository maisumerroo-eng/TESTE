import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { BlurFade } from "@/components/fx";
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
    <section aria-labelledby="noite-title" className={compact ? "" : "border-t"}>
      <div
        className={
          compact
            ? "grid gap-10 py-4"
            : "mx-auto grid max-w-6xl gap-12 px-5 py-20 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:py-28"
        }
      >
        <BlurFade>
          <p className="text-xs font-bold uppercase tracking-[0.35em] text-primary">A noite</p>
          <h2 id="noite-title" className="sr-only">
            Sobre a {ev.title}
          </h2>
          <div className="mt-6 space-y-6">
            {paragraphs.map((p, i) => (
              <p
                key={p}
                className={
                  i === 0
                    ? "max-w-[24ch] font-display text-3xl font-bold leading-[1.15] md:text-[2.6rem]"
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
          <dl className="divide-y rounded-lg border bg-card">
            {facts.map(([label, value]) => (
              <div
                key={label}
                className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-baseline gap-4 px-5 py-4"
              >
                <dt className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  {label}
                </dt>
                <dd className="first-letter:uppercase">{value}</dd>
              </div>
            ))}
          </dl>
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
      className="mx-auto grid max-w-6xl gap-10 px-5 py-20 md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] md:py-28"
    >
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.35em] text-primary">
          Antes de comprar
        </p>
        <h2 id="faq-title" className="mt-3 text-3xl font-bold md:text-5xl">
          Dúvidas rápidas
        </h2>
      </div>
      <Accordion type="single" collapsible className="border-t">
        {ev.faq.map((f) => (
          <AccordionItem key={f.q} value={f.q}>
            <AccordionTrigger className="py-5 text-left text-base">{f.q}</AccordionTrigger>
            <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
