import { queryOptions, useQuery } from "@tanstack/react-query";
import { CURRENT_EVENT, splitLines } from "./event";
import { getEventSettings } from "./event.functions";
import { listPublicTicketTypes } from "./ticket-types.functions";

export const eventQueryKey = ["event-settings"];
export const ticketTypesQueryKey = ["ticket-types"];

export const eventOptions = queryOptions({
  queryKey: eventQueryKey,
  queryFn: () => getEventSettings(),
  staleTime: 15_000,
  refetchInterval: 60_000,
});

// Preço é o que mais muda pelo painel: quem está com a página aberta recebe o valor novo ao
// voltar para a aba ou em até 1 minuto, e o checkout sempre confere com o servidor antes de cobrar.
export const ticketTypesOptions = queryOptions({
  queryKey: ticketTypesQueryKey,
  queryFn: () => listPublicTicketTypes(),
  staleTime: 5_000,
  refetchInterval: 60_000,
  refetchOnWindowFocus: true,
});

export type PublicEvent = ReturnType<typeof useEvent>;

/** Detalhes públicos da festa, com os padrões de CURRENT_EVENT quando o painel ainda não salvou nada. */
export function useEvent() {
  const { data, error, isError } = useQuery(eventOptions);
  if (isError) throw error;
  if (!data) return { ...CURRENT_EVENT, loaded: false };
  return {
    ...CURRENT_EVENT,
    loaded: true,
    title: data.title,
    subtitle: data.subtitle || CURRENT_EVENT.subtitle,
    date: data.date ?? "",
    time: data.time,
    endTime: data.end_time,
    venue: data.venue,
    address: data.address,
    city: data.city,
    locationMapUrl: data.location_map_url,
    description: data.description || CURRENT_EVENT.description,
    highlights: splitLines(data.highlights),
    policy: data.policy || CURRENT_EVENT.policy,
    salesOpen: data.sales_open,
    whatsappGroupUrl: data.whatsapp_group_url,
    cover: data.has_cover
      ? `/api/public/event/cover?v=${encodeURIComponent(data.updated_at)}`
      : CURRENT_EVENT.cover,
  };
}

export function useTicketTypes() {
  return useQuery(ticketTypesOptions);
}
