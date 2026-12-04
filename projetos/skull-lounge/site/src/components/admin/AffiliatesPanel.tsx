import { useQuery, useQueryClient } from "@tanstack/react-query";
import { refreshAdminData } from "@/lib/admin-refresh";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Copy, Gift, Link2, MessageCircle, Users } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createAffiliate,
  issueAffiliateReward,
  listAffiliates,
  updateAffiliateReward,
} from "@/lib/affiliates.functions";
import { listAdminTicketTypes } from "@/lib/ticket-types.functions";
import { AFFILIATE_TICKETS_PER_REWARD } from "@/lib/affiliate-rewards";
import { formatBRL, maskCPF } from "@/lib/tickets";
import { adminTicketTypesKey } from "./TicketTypesPanel";
import { Skeleton } from "@/components/loading";

const selectClass =
  "h-10 w-full rounded-md border bg-background px-3 text-sm focus-visible:outline-2 focus-visible:outline-primary";

export function AffiliatesPanel() {
  const queryClient = useQueryClient();
  const list = useServerFn(listAffiliates);
  const create = useServerFn(createAffiliate);
  const issueReward = useServerFn(issueAffiliateReward);
  const updateReward = useServerFn(updateAffiliateReward);
  const loadTypes = useServerFn(listAdminTicketTypes);
  const { data: ticketTypes = [] } = useQuery({
    queryKey: adminTicketTypesKey,
    queryFn: () => loadTypes(),
  });
  const [creating, setCreating] = useState(false);
  const [issuing, setIssuing] = useState<string>();
  const {
    data: affiliates = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["affiliates"],
    queryFn: () => list(),
  });

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    setCreating(true);
    try {
      const affiliate = await create({
        data: {
          name: String(fields.get("name")),
          email: String(fields.get("email")),
          cpf: String(fields.get("cpf") ?? "") || undefined,
          reward_ticket_type_id: String(fields.get("reward")),
        },
      });
      form.reset();
      await refetch();
      toast.success(
        `Afiliado cadastrado. Link: ${window.location.origin}/checkout?af=${affiliate.code}`,
      );
    } catch (createError) {
      toast.error(
        createError instanceof Error ? createError.message : "Não foi possível cadastrar.",
      );
    } finally {
      setCreating(false);
    }
  }

  async function copyLink(code: string) {
    const link = `${window.location.origin}/checkout?af=${encodeURIComponent(code)}`;
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Link de afiliado copiado.");
    } catch {
      toast.error("Não foi possível copiar o link.");
    }
  }

  async function giveReward(affiliateId: string) {
    if (issuing) return;
    setIssuing(affiliateId);
    try {
      const { orderId, ticketName } = await issueReward({ data: { affiliateId } });
      await queryClient.invalidateQueries({ queryKey: ["affiliates"] });
      await refreshAdminData(queryClient);
      toast.success(`${ticketName} emitido. Pedido ${orderId.slice(0, 8)}.`);
    } catch (issueError) {
      toast.error(issueError instanceof Error ? issueError.message : "Não foi possível emitir.");
    } finally {
      setIssuing(undefined);
    }
  }

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border bg-card p-5 md:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-full bg-primary/10 text-primary">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Cadastrar afiliado</h2>
            <p className="text-sm text-muted-foreground">
              A cada {AFFILIATE_TICKETS_PER_REWARD} ingressos pagos vendidos pelo link, você libera
              1 ingresso cortesia do tipo escolhido. Ingressos grátis não contam.
            </p>
          </div>
        </div>
        <form onSubmit={submit} className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="affiliate-name">Nome completo</Label>
            <Input id="affiliate-name" name="name" minLength={3} maxLength={100} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="affiliate-email">E-mail</Label>
            <Input id="affiliate-email" name="email" type="email" maxLength={255} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="affiliate-cpf">CPF (opcional, pode repetir)</Label>
            <Input
              id="affiliate-cpf"
              name="cpf"
              inputMode="numeric"
              placeholder="000.000.000-00"
              onChange={(event) => {
                event.currentTarget.value = maskCPF(event.currentTarget.value);
              }}
            />
          </div>
          <div className="space-y-2 md:col-span-3">
            <Label htmlFor="affiliate-reward">Ingresso que o afiliado ganha de cortesia</Label>
            <select
              id="affiliate-reward"
              name="reward"
              required
              defaultValue=""
              className={selectClass}
            >
              <option value="" disabled>
                Escolha o ingresso
              </option>
              {ticketTypes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name} ({formatBRL(type.price_cents)})
                  {type.active ? "" : " · oculto no site"}
                </option>
              ))}
            </select>
          </div>
          <button
            disabled={creating || !ticketTypes.length}
            className="min-h-11 rounded-full bg-gold px-5 font-bold text-primary-foreground disabled:opacity-60 md:col-span-3 md:justify-self-start"
          >
            {creating ? "Cadastrando..." : "Criar link de afiliado"}
          </button>
        </form>
      </section>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-destructive p-4 text-sm text-destructive"
        >
          Não foi possível carregar os afiliados: {error.message}
        </p>
      )}
      {isLoading && (
        <div className="space-y-4" aria-label="Carregando afiliados">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      )}
      {!isLoading && affiliates.length === 0 && !error && (
        <p className="rounded-xl border p-6 text-center text-muted-foreground">
          Nenhum afiliado cadastrado ainda.
        </p>
      )}

      <div className="space-y-5">
        {affiliates.map((affiliate) => {
          const referralUrl = `${window.location.origin}/checkout?af=${encodeURIComponent(affiliate.code)}`;
          return (
            <article key={affiliate.id} className="overflow-hidden rounded-2xl border bg-card">
              <div className="space-y-5 p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="text-xl font-bold text-gold">{affiliate.name}</h3>
                    <p className="text-sm text-muted-foreground">{affiliate.email}</p>
                    {affiliate.cpf && (
                      <p className="text-xs text-muted-foreground">CPF {maskCPF(affiliate.cpf)}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => void copyLink(affiliate.code)}
                    className="inline-flex min-h-10 items-center gap-2 rounded-full border border-primary px-4 text-sm font-bold text-primary"
                  >
                    <Copy className="h-4 w-4" />
                    Copiar link
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-background p-3 text-xs">
                  <Link2 className="h-4 w-4 shrink-0 text-primary" />
                  <code className="min-w-0 break-all text-muted-foreground">{referralUrl}</code>
                </div>

                <div className="flex flex-wrap items-end gap-3">
                  <div className="min-w-56 flex-1 space-y-2">
                    <Label htmlFor={`reward-${affiliate.id}`}>Ingresso da cortesia</Label>
                    <select
                      id={`reward-${affiliate.id}`}
                      className={selectClass}
                      value={affiliate.reward_ticket_type_id ?? ""}
                      onChange={async (event) => {
                        try {
                          await updateReward({
                            data: {
                              affiliateId: affiliate.id,
                              reward_ticket_type_id: event.target.value,
                            },
                          });
                          await queryClient.invalidateQueries({ queryKey: ["affiliates"] });
                          toast.success("Ingresso da cortesia atualizado.");
                        } catch (updateError) {
                          toast.error(
                            updateError instanceof Error
                              ? updateError.message
                              : "Não foi possível trocar.",
                          );
                        }
                      }}
                    >
                      <option value="" disabled>
                        Escolha o ingresso
                      </option>
                      {ticketTypes.map((type) => (
                        <option key={type.id} value={type.id}>
                          {type.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  {!affiliate.reward_ticket_type_id && (
                    <p className="text-xs text-destructive">
                      Escolha o ingresso para poder liberar a cortesia.
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                  <Metric
                    label="Ingressos pagos indicados"
                    value={affiliate.progress.paidTickets}
                  />
                  <Metric
                    label="Para a próxima cortesia"
                    value={affiliate.progress.ticketsToNextReward}
                  />
                  <Metric
                    label="Cortesias disponíveis"
                    value={affiliate.progress.availableRewards}
                  />
                  <Metric label="Cortesias emitidas" value={affiliate.progress.rewardsIssued} />
                </div>

                {affiliate.progress.availableRewards > 0 ? (
                  // Bateu a meta: botão grande em destaque para gerar o ingresso cortesia.
                  <div className="flex flex-wrap items-center gap-4 rounded-lg border border-primary bg-primary/10 p-4">
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-lg font-black uppercase">
                        Meta batida: {affiliate.progress.availableRewards} cortesia
                        {affiliate.progress.availableRewards > 1 ? "s" : ""} para gerar
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {affiliate.reward_ticket_name
                          ? `Ingresso: ${affiliate.reward_ticket_name}`
                          : "Escolha acima qual ingresso ele ganha."}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={!affiliate.reward_ticket_type_id || !!issuing}
                      onClick={() => void giveReward(affiliate.id)}
                      className="inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-6 font-black uppercase tracking-wider text-primary-foreground disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Gift className="h-4 w-4" />
                      {issuing === affiliate.id ? "Gerando..." : "Gerar ingresso"}
                    </button>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Faltam {affiliate.progress.ticketsToNextReward} ingresso(s) pago(s) para o botão
                    "Gerar ingresso" aparecer.
                  </p>
                )}

                <a
                  href={`#emitir?afiliado=${affiliate.id}`}
                  className="inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm font-bold"
                >
                  <MessageCircle className="h-4 w-4 text-success" />
                  Registrar venda pelo WhatsApp
                </a>

                {affiliate.reward_orders.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-bold">Ingressos cortesia</p>
                    <ul className="space-y-1 text-sm">
                      {affiliate.reward_orders.map((reward) => (
                        <li key={reward.id} className="flex flex-wrap items-center gap-2">
                          <a
                            href={`/pedido/${reward.id}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-primary underline"
                          >
                            Abrir ingresso em PDF
                          </a>
                          <span className="text-xs text-muted-foreground">
                            {reward.used_at ? "Utilizado" : "Disponível"} · pedido{" "}
                            {reward.id.slice(0, 8)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="border-t">
                <details>
                  <summary className="cursor-pointer px-5 py-4 text-sm font-bold">
                    Compras pelo link ({affiliate.referral_orders.length})
                  </summary>
                  <div className="overflow-x-auto border-t">
                    <table className="w-full min-w-[640px] text-left text-sm">
                      <thead className="bg-background text-xs uppercase text-muted-foreground">
                        <tr>
                          <th className="p-3">Comprador</th>
                          <th className="p-3">Ingressos</th>
                          <th className="p-3">Valor</th>
                          <th className="p-3">Pagamento</th>
                        </tr>
                      </thead>
                      <tbody>
                        {affiliate.referral_orders.map((order) => (
                          <tr key={order.id} className="border-t">
                            <td className="p-3">
                              <p>{order.full_name}</p>
                              <p className="text-xs text-muted-foreground">{order.email}</p>
                            </td>
                            <td className="p-3">
                              {order.quantity} total · {order.affiliate_ticket_count} pagos
                            </td>
                            <td className="p-3">{formatBRL(order.amount_cents)}</td>
                            <td className="p-3">
                              {order.status === "paid"
                                ? "Pago"
                                : order.status === "pending"
                                  ? "Pendente"
                                  : "Cancelado"}
                            </td>
                          </tr>
                        ))}
                        {affiliate.referral_orders.length === 0 && (
                          <tr>
                            <td colSpan={4} className="p-4 text-center text-muted-foreground">
                              Ainda não há compras por este link.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </details>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border p-3">
      <p className="text-[10px] uppercase leading-tight text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-xl font-bold text-gold">{value}</p>
    </div>
  );
}
