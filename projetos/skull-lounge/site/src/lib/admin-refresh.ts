import type { QueryClient } from "@tanstack/react-query";

/** Depois de apagar, dar check-in, marcar pago ou emitir: recarrega lista, visão geral e afiliados juntos. */
export function refreshAdminData(qc: QueryClient) {
  return qc.invalidateQueries({
    predicate: (q) => ["orders", "sales-overview", "affiliates"].includes(String(q.queryKey[0])),
  });
}
