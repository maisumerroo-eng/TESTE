import { ExternalLink, MapPin } from "lucide-react";
import { getGoogleMapsDirectionsUrl, getGoogleMapsEmbedUrl } from "@/lib/google-maps";
import { SectionHead } from "@/components/fx";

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
    <section aria-labelledby="chegar-title">
      <div className="site-x py-20 md:py-28">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <SectionHead eyebrow="Planeje sua chegada" title="Como chegar" id="chegar-title">
            <p className="mt-4 max-w-xl text-muted-foreground">
              Confira a localização do evento no mapa e trace sua rota até a Skull.
            </p>
          </SectionHead>
          {directionsUrl && (
            <a
              href={directionsUrl}
              target="_blank"
              rel="noreferrer"
              className="press hidden min-h-12 items-center justify-center gap-2 rounded-md border border-primary px-6 font-display text-lg font-semibold text-primary transition hover:bg-primary hover:text-primary-foreground md:inline-flex"
            >
              Abrir rota no Google Maps
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
        </div>

        <div className="grid overflow-hidden rounded-md border border-primary/35 bg-card shadow-[0_30px_60px_-34px_rgb(0_0_0/85%)] md:grid-cols-[minmax(0,1.5fr)_minmax(260px,0.8fr)]">
          <div className="min-h-[320px] bg-muted md:min-h-[440px]">
            {embedUrl ? (
              <iframe
                title={`Mapa de localização: ${event.venue || "evento Skull"}`}
                src={embedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="h-full min-h-[320px] w-full border-0 [filter:invert(0.92)_hue-rotate(180deg)_saturate(0.55)_brightness(0.95)] md:min-h-[440px]"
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
              <p className="font-display text-sm font-bold uppercase tracking-[0.14em] text-primary">
                Local do evento
              </p>
              <h3 className="mt-2 text-3xl font-bold uppercase text-[#F6EBD3]">
                {event.venue || "Local em breve"}
              </h3>
            </div>
            <p className="leading-relaxed text-muted-foreground">
              {[event.address, event.city].filter(Boolean).join(", ") || "Endereço a anunciar"}
            </p>
            {directionsUrl && (
              <a
                href={directionsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-2 font-bold text-primary underline-offset-4 hover:underline md:hidden"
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
