import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getSalesOverview } from "@/lib/orders.functions";
import { formatBRL } from "@/lib/tickets";
import { formatDateParts } from "@/lib/dates";
import { Skeleton } from "@/components/loading";

/** Visão geral da festa atual: o que entrou de dinheiro, quantas pessoas e por qual ingresso. */
export function OverviewPanel({ onGo }: { onGo: (tab: "emitir" | "ingressos" | "festa") => void }) {
  const load = useServerFn(getSalesOverview);
  const { data, error, isPending } = useQuery({
    queryKey: ["sales-overview"],
    queryFn: () => load(),
    refetchInterval: 10_000,
    staleTime: 0, // número de caixa: sempre o do banco ao abrir a aba
  });

  if (isPending)
    return (
      <div className="space-y-6" aria-label="Carregando números">
        <Skeleton className="h-10 w-1/3" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
        <Skeleton className="h-48 w-full" />
      </div>
    );
  if (error || !data)
    return (
      <p role="alert" className="text-destructive">
        Não foi possível carregar: {error?.message}
      </p>
    );

  const { totals, byCategory, byDay, event, others } = data;
  const maxDay = Math.max(1, ...byDay.map((d) => d.people));
  const maxCat = Math.max(1, ...byCategory.map((c) => c.qty));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-primary">Festa atual</p>
          <h2 className="mt-1 text-3xl font-bold">{event.title}</h2>
          <p className="text-sm first-letter:uppercase text-muted-foreground">
            {formatDateParts(event.date ?? "").long} ·{" "}
            <span className={event.sales_open ? "text-success" : "text-destructive"}>
              {event.sales_open ? "vendas abertas" : "vendas encerradas"}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <QuickLink onClick={() => onGo("emitir")}>Emitir ingresso</QuickLink>
          <QuickLink onClick={() => onGo("ingressos")}>Mudar preços</QuickLink>
          <QuickLink onClick={() => onGo("festa")}>Editar festa</QuickLink>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border md:grid-cols-4">
        <Kpi
          label="Receita"
          value={formatBRL(totals.revenue).replace("Grátis", "R$ 0,00")}
          strong
        />
        <Kpi label="Pessoas com ingresso" value={totals.people} />
        <Kpi label="Já entraram" value={`${totals.inside} de ${totals.people}`} />
        <Kpi label="Aguardando pagamento" value={totals.pending_orders} />
        <Kpi label="Pedidos pagos" value={totals.paid_orders} />
        <Kpi
          label="Online (InfinitePay)"
          value={formatBRL(totals.online_revenue).replace("Grátis", "R$ 0,00")}
        />
        <Kpi
          label="Pelo WhatsApp"
          value={formatBRL(totals.whatsapp_revenue).replace("Grátis", "R$ 0,00")}
        />
        <Kpi
          label="Ticket médio"
          value={
            totals.paid_orders
              ? formatBRL(Math.round(totals.revenue / totals.paid_orders)).replace(
                  "Grátis",
                  "R$ 0,00",
                )
              : "R$ 0,00"
          }
        />
      </dl>
      {others.orders > 0 && (
        <p className="rounded-lg border border-dashed px-4 py-3 text-sm text-muted-foreground">
          Fora desta data: {others.orders} {others.orders === 1 ? "pedido pago" : "pedidos pagos"} (
          {formatBRL(others.revenue).replace("Grátis", "R$ 0,00")}, {others.inside} de{" "}
          {others.people} já entraram). Não somam nos números acima porque o pedido está em outra
          data da festa.
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border bg-card p-5">
          <h3 className="font-display text-lg font-bold">Por ingresso</h3>
          {byCategory.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">Nenhuma venda ainda.</p>
          ) : (
            <ul className="mt-4 space-y-4">
              {byCategory.map((c) => (
                <li key={c.name}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="font-bold">{c.name}</span>
                    <span className="tabular-nums text-muted-foreground">
                      {c.qty} · {formatBRL(c.revenue).replace("Grátis", "R$ 0,00")}
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${(c.qty / maxCat) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-lg border bg-card p-5">
          <h3 className="font-display text-lg font-bold">Pessoas por dia (últimos 21 dias)</h3>
          {byDay.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">Nenhuma venda no período.</p>
          ) : (
            <div
              className="mt-6 flex h-40 items-end gap-1.5"
              role="img"
              aria-label="Gráfico de vendas por dia"
            >
              {byDay.map((d) => (
                <div key={d.day} className="group flex flex-1 flex-col items-center gap-1">
                  <span className="text-[10px] tabular-nums text-muted-foreground opacity-0 group-hover:opacity-100">
                    {d.people}
                  </span>
                  <div
                    className="w-full rounded-t bg-primary/80 transition group-hover:bg-primary"
                    style={{ height: `${Math.max(4, (d.people / maxDay) * 120)}px` }}
                    title={`${d.day.split("-").reverse().join("/")}: ${d.people} pessoa(s), ${formatBRL(d.revenue)}`}
                  />
                  <span className="text-[10px] tabular-nums text-muted-foreground">
                    {d.day.slice(8)}/{d.day.slice(5, 7)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function Kpi({
  label,
  value,
  strong,
}: {
  label: string;
  value: string | number;
  strong?: boolean;
}) {
  return (
    <div className="bg-card p-4">
      <dt className="text-xs uppercase tracking-widest text-muted-foreground">{label}</dt>
      <dd
        className={`mt-1 font-display font-bold tabular-nums ${strong ? "text-3xl text-primary" : "text-2xl"}`}
      >
        {value}
      </dd>
    </div>
  );
}

function QuickLink({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="h-10 rounded-full border px-4 text-sm font-bold hover:border-primary"
    >
      {children}
    </button>
  );
}
