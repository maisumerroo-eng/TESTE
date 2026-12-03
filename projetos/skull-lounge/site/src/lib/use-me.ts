import { queryOptions, useQuery } from "@tanstack/react-query";
import { getMe } from "./customer.functions";

export const meQueryKey = ["me"];

export const meOptions = queryOptions({
  queryKey: meQueryKey,
  queryFn: () => getMe(),
  staleTime: 60_000,
});

/** Conta do comprador logada no navegador (null quando não entrou). */
export function useMe() {
  return useQuery(meOptions);
}
