import { queryOptions } from "@tanstack/react-query";
import { getPublicContent } from "./content.functions";

export const publicContentOptions = queryOptions({
  queryKey: ["public-content"],
  queryFn: () => getPublicContent(),
  staleTime: 60_000,
  refetchInterval: 240_000,
});
