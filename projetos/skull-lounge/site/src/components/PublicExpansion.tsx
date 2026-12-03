import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Calendar, Clock, Instagram, MapPin, Expand, MessageCircle } from "lucide-react";
import { publicContentOptions } from "@/lib/content-query";
import { formatDateParts } from "@/lib/dates";
import { CONTACT_PHONE, INSTAGRAM_URL, WHATSAPP_URL } from "@/lib/social";
import { organizerLine } from "@/lib/legal";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { SectionHead } from "@/components/fx";

const partners = [
  { name: "Old Parr", image: "/assets/old-parr.avif" },
  { name: "Jack Daniel’s", image: "/assets/jack-daniels.svg" },
  { name: "Ballantine’s", image: "/assets/ballantines.png" },
  { name: "Gin Rocks", image: "/assets/gin-rocks.png" },
];

export function PublicExpansion() {
  const { data } = useSuspenseQuery(publicContentOptions);
  const [selected, setSelected] = useState<(typeof data.photos)[number] | null>(null);

  return (
    <>
      {/* Vazias, estas seções só ocupavam espaço: aparecem quando o painel tiver conteúdo. */}
      {data.events.length > 0 && (
        <section aria-labelledby="proximos-title">
          <div className="site-x py-20 md:py-28">
            <SectionHead eyebrow="A próxima noite" title="Próximos eventos" id="proximos-title" />
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {data.events.map((event) => (
                <article
                  key={event.id}
                  className="overflow-hidden rounded-md border border-primary/35 bg-card"
                >
                  <img
                    src={event.image}
                    alt={event.title}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <div className="space-y-3 p-5">
                    <h3 className="text-2xl font-bold uppercase text-[#F6EBD3]">{event.title}</h3>
                    <p className="flex gap-2 text-sm">
                      <Calendar className="h-4 w-4 shrink-0 text-primary" />
                      {formatDateParts(event.date).long}
                    </p>
                    <p className="flex gap-2 text-sm">
                      <Clock className="h-4 w-4 shrink-0 text-primary" />
                      {event.time}
                    </p>
                    <p className="flex gap-2 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4 shrink-0 text-primary" />
                      <span>
                        {event.venue}
                        <br />
                        {event.address}, {event.city}
                      </span>
                    </p>
                    {event.description && (
                      <p className="whitespace-pre-line text-sm text-muted-foreground">
                        {event.description}
                      </p>
                    )}
                    <Button variant="outline" asChild>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${event.venue}, ${event.address}, ${event.city}`)}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <MapPin />
                        Localização
                      </a>
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {data.photos.length > 0 && (
        <section aria-labelledby="estrela-title" className="site-x py-20 md:py-28">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHead eyebrow="Quem faz a noite" title="Estrela da Noite" id="estrela-title" />
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer"
              className="press flex items-center gap-2 font-display text-lg font-semibold text-primary"
            >
              <Instagram className="h-4 w-4" />
              @skull.lounge
            </a>
          </div>
          {
            <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
              {data.photos.map((photo) => (
                <Button
                  key={photo.id}
                  variant="ghost"
                  onClick={() => setSelected(photo)}
                  aria-label={`Ampliar ${photo.title}`}
                  className="group relative block h-auto overflow-hidden rounded-lg p-0"
                >
                  <img
                    src={photo.image}
                    alt={photo.title}
                    loading="lazy"
                    className="aspect-square w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background/65 p-3 opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
                    <Instagram className="h-6 w-6" />
                    <span className="whitespace-normal text-center">{photo.title}</span>
                    <Expand className="h-4 w-4" />
                  </span>
                </Button>
              ))}
            </div>
          }
          <Dialog
            open={!!selected}
            onOpenChange={(open) => {
              if (!open) setSelected(null);
            }}
          >
            <DialogContent className="max-h-[90svh] max-w-3xl overflow-y-auto">
              <DialogTitle>{selected?.title}</DialogTitle>
              <DialogDescription>
                {selected && formatDateParts(selected.event_date).long}
              </DialogDescription>
              {selected && (
                <img
                  src={selected.image}
                  alt={selected.title}
                  className="max-h-[65svh] w-full object-contain"
                />
              )}
            </DialogContent>
          </Dialog>
        </section>
      )}

      <section aria-labelledby="parceiros-title">
        <div className="site-x py-20 md:py-24">
          <SectionHead
            eyebrow="Nossos parceiros"
            title={
              <span className="text-[clamp(1.9rem,3.6vw,2.9rem)]">
                Franquias brasileiras que temos parceria de atacado
              </span>
            }
            id="parceiros-title"
            className="max-w-4xl"
          />
          <div className="mt-12 grid grid-cols-2 items-center gap-8 md:grid-cols-4">
            {partners.map((partner) => (
              <div key={partner.name} className="text-center">
                <img
                  src={partner.image}
                  alt={partner.name}
                  loading="lazy"
                  className="mx-auto h-24 w-full max-w-44 object-contain opacity-80 grayscale-[35%] transition hover:opacity-100 hover:grayscale-0"
                />
                <p className="mt-3 text-sm text-muted-foreground">{partner.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function SkullFooter() {
  return (
    <footer className="site-x flex flex-col items-center gap-6 border-t border-primary/20 pb-28 pt-16 text-center md:pb-16">
      <img
        src="/assets/skull-logo-192.webp"
        alt="Skull Lounge & Nightclub"
        loading="lazy"
        className="h-24 w-24 object-contain"
      />
      <p className="font-display text-3xl text-primary">Seja feliz</p>
      <div className="flex flex-wrap justify-center gap-6 text-sm">
        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-11 items-center gap-2"
        >
          <Instagram className="h-4 w-4 text-primary" />
          @skull.lounge
        </a>
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-11 items-center gap-2"
        >
          <MessageCircle className="h-4 w-4 text-primary" />
          {CONTACT_PHONE}
        </a>
      </div>
      <Link
        to="/privacidade"
        className="inline-flex min-h-11 items-center text-xs text-muted-foreground underline"
      >
        Privacidade e proteção de dados
      </Link>
      <Link
        to="/termos"
        className="inline-flex min-h-11 items-center text-xs text-muted-foreground underline"
      >
        Termos de compra e cancelamento
      </Link>
      {organizerLine() && <p className="text-xs text-muted-foreground">{organizerLine()}</p>}
      <p className="text-xs text-muted-foreground">Um projeto Fator Marketing</p>
      <Link
        to="/admin"
        className="inline-flex min-h-11 items-center text-xs text-muted-foreground/70 underline-offset-4 hover:underline"
      >
        Área do produtor
      </Link>
    </footer>
  );
}
