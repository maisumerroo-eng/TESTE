import { ExternalLink, MapPin } from "lucide-react";
import { getGoogleMapsDirectionsUrl, getGoogleMapsEmbedUrl } from "@/lib/google-maps";

type MapEvent = {
  venue: string;
  address: string;
  city: string;
  locationMapUrl: string;
};

export function EventMapSection({ event }: { event: MapEvent }) {
  const searchQuery = [event.venue, event.address, event.city].filter(Boolean).join(", ");
  const embedUrl = getGoogleMapsEmbedUrl(event.locationMapUrl, searchQuery);
  const directionsUrl = getGoogleMapsDirectionsUrl(event.locationMapUrl, searchQuery);

  return (
    <section className="border-y border-primary/20 bg-secondary/30">
      <div className="mx-auto max-w-6xl px-5 py-16 md:py-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-primary">
              Planeje sua chegada
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold text-gold md:text-5xl">
              Como chegar
            </h2>
            <p className="mt-3 max-w-xl text-muted-foreground">
              Confira a localização do evento no mapa e trace sua rota até a Skull.
            </p>
          </div>
          {directionsUrl && (
            <a
              href={directionsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gold px-6 font-bold text-primary-foreground transition hover:brightness-110"
            >
              Abrir rota no Google Maps
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
        </div>

        <div className="grid overflow-hidden rounded-2xl border border-primary/25 bg-card shadow-gold md:grid-cols-[minmax(0,1.5fr)_minmax(260px,0.8fr)]">
          <div className="min-h-[320px] bg-muted md:min-h-[440px]">
            {embedUrl ? (
              <iframe
                title={`Mapa de localização: ${event.venue || "evento Skull"}`}
                src={embedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="h-full min-h-[320px] w-full border-0 md:min-h-[440px]"
              />
            ) : (
              <div className="flex h-full min-h-[320px] flex-col items-center justify-center gap-3 p-8 text-center md:min-h-[440px]">
                <MapPin className="h-10 w-10 text-primary" />
                <p className="font-bold">Localização a anunciar</p>
                <p className="max-w-sm text-sm text-muted-foreground">
                  O mapa será exibido assim que a localização for cadastrada no painel.
                </p>
              </div>
            )}
          </div>
          <div className="flex flex-col justify-center gap-5 border-t border-border p-6 md:border-l md:border-t-0 md:p-9">
            <div className="grid h-12 w-12 place-items-center rounded-full border border-primary/40 bg-primary/10 text-primary">
              <MapPin className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-primary">
                Local do evento
              </p>
              <h3 className="mt-2 text-2xl font-bold">{event.venue || "Local em breve"}</h3>
            </div>
            <p className="leading-relaxed text-muted-foreground">
              {[event.address, event.city].filter(Boolean).join(", ") || "Endereço a anunciar"}
            </p>
            {directionsUrl && (
              <a
                href={directionsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 font-bold text-primary underline-offset-4 hover:underline md:hidden"
              >
                Ver rota no Google Maps
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
