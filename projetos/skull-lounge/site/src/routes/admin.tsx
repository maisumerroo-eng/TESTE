import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useRef, useState, lazy, Suspense } from "react";
import { toast } from "sonner";
import { MessageCircle, Search, Ticket } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  cancelOrder,
  checkInTicket,
  listOrders,
  markOrderPaid,
  recheckPayment,
} from "@/lib/orders.functions";
import { adminLogin, adminLogout, getAdminSession } from "@/lib/admin-auth";
import { describeOrder, formatBRL, whatsappLink } from "@/lib/tickets";
import { cn } from "@/lib/utils";
import { useEvent } from "@/lib/use-event";
import { ContentEditor } from "@/components/ContentEditor";
import { AffiliatesPanel } from "@/components/admin/AffiliatesPanel";
import { EventEditor } from "@/components/admin/EventEditor";
import { TicketTypesPanel } from "@/components/admin/TicketTypesPanel";
import { VenuePhotosPanel } from "@/components/admin/VenuePhotosPanel";
import { ManualTicketPanel } from "@/components/admin/ManualTicketPanel";
import { OverviewPanel } from "@/components/admin/OverviewPanel";

const Scanner = lazy(() =>
  import("@yudiel/react-qr-scanner").then((m) => ({ default: m.Scanner })),
);

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Painel · Skull" },
      { name: "description", content: "Painel da Skull." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Admin,
});

function Admin() {
  const status = useServerFn(getAdminSession);
  const { data, error } = useQuery({ queryKey: ["admin-session"], queryFn: () => status() });
  if (error)
    return (
      <main className="mx-auto max-w-xl px-4 py-20 text-center">
        <p role="alert" className="font-bold text-destructive">
          Não foi possível carregar o painel: {error.message}
        </p>
      </main>
    );
  if (!data) return null;
  if (!data.isAdmin) return <Login configured={data.configured} />;
  return <Panel />;
}

function Login({ configured }: { configured: boolean }) {
  const qc = useQueryClient();
  const login = useServerFn(adminLogin);
  const [loading, setLoading] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setLoading(true);
    try {
      await login({ data: { email: String(f.get("email")), password: String(f.get("password")) } });
      await qc.invalidateQueries({ queryKey: ["admin-session"] });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível entrar.");
    } finally {
      setLoading(false);
    }
  }
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-4">
      <img src="/assets/skull-mark-gold.png" alt="Skull Lounge" className="h-20 w-auto" />
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-lg border bg-card p-6">
        <h1 className="text-2xl font-bold text-primary">Painel Skull</h1>
        {!configured && (
          <p role="alert" className="rounded-md border border-destructive/60 p-3 text-sm">
            A senha do painel ainda não foi definida no servidor.
          </p>
        )}
        <div className="space-y-2">
          <Label htmlFor="email">E-mail</Label>
          <Input id="email" name="email" type="email" autoComplete="username" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Senha</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </div>
        <button
          disabled={loading}
          className="inline-flex h-12 w-full items-center justify-center rounded-full bg-primary font-bold text-primary-foreground disabled:opacity-50"
        >
          {loading ? "Entrando..." : "Entrar"}
        </button>
        <p className="text-center text-xs text-muted-foreground">
          O acesso fica salvo neste aparelho por 30 dias.
        </p>
      </form>
    </main>
  );
}

type CheckResult = Awaited<ReturnType<typeof checkInTicket>>;
type Order = Awaited<ReturnType<typeof listOrders>>[number];

const TABS = [
  ["geral", "Visão geral"],
  ["checkin", "Check-in"],
  ["pedidos", "Pedidos"],
  ["emitir", "Emitir ingresso"],
  ["ingressos", "Ingressos"],
  ["festa", "Festa"],
  ["fotos", "Fotos do espaço"],
  ["events", "Próximos eventos"],
  ["photos", "Estrela da Noite"],
  ["affiliates", "Afiliados"],
] as const;
type Tab = (typeof TABS)[number][0];

function Panel() {
  const qc = useQueryClient();
  const list = useServerFn(listOrders);
  const logout = useServerFn(adminLogout);
  const ordersQuery = useQuery({
    queryKey: ["orders"],
    queryFn: () => list(),
    refetchInterval: 15000,
  });
  const [tab, setTab] = useState<Tab>("geral");
  // Lê a aba do endereço (#pedidos, #festa...) depois de montar, para não divergir do HTML do servidor.
  useEffect(() => {
    // "#emitir?afiliado=..." abre a aba e passa dados para ela; também reage a links internos.
    const sync = () => {
      const key = window.location.hash.slice(1).split("?")[0];
      const fromHash = TABS.find(([k]) => k === key)?.[0];
      if (fromHash) setTab(fromHash);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  const choose = (k: Tab) => {
    setTab(k);
    window.history.replaceState(null, "", `#${k}`);
  };

  const signOut = (
    <button
      onClick={async () => {
        await logout();
        qc.clear();
        window.location.assign("/admin");
      }}
      className="text-sm text-muted-foreground underline"
    >
      Sair
    </button>
  );

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-primary">Painel</h1>
        <div className="flex items-center gap-4">
          <a href="/" target="_blank" rel="noreferrer" className="text-sm underline">
            Ver site
          </a>
          {signOut}
        </div>
      </div>
      <nav
        aria-label="Seções do painel"
        className="-mx-4 flex gap-1 overflow-x-auto border-b px-4 pb-px [scrollbar-width:none]"
      >
        {TABS.map(([k, label]) => (
          <button
            key={k}
            onClick={() => choose(k)}
            aria-current={tab === k ? "page" : undefined}
            className={cn(
              "shrink-0 border-b-2 px-3 py-3 text-sm font-bold transition",
              tab === k
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {label}
          </button>
        ))}
      </nav>
      {tab === "geral" && <OverviewPanel onGo={choose} />}
      {tab === "checkin" && <CheckIn orders={ordersQuery.data ?? []} />}
      {tab === "pedidos" && (
        <OrdersTable orders={ordersQuery.data ?? []} error={ordersQuery.error} />
      )}
      {tab === "emitir" && <ManualTicketPanel />}
      {tab === "ingressos" && <TicketTypesPanel />}
      {tab === "festa" && <EventEditor />}
      {tab === "fotos" && <VenuePhotosPanel />}
      {(tab === "events" || tab === "photos") && <ContentEditor kind={tab} />}
      {tab === "affiliates" && <AffiliatesPanel />}
    </main>
  );
}

function CheckIn({ orders }: { orders: Order[] }) {
  const qc = useQueryClient();
  const check = useServerFn(checkInTicket);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [manual, setManual] = useState("");
  const busy = useRef(false);

  async function verify(token: string) {
    if (busy.current) return;
    busy.current = true;
    try {
      const r = await check({ data: { token } });
      setResult(r);
      qc.invalidateQueries({ queryKey: ["orders"] });
    } catch {
      toast.error("Erro ao verificar");
    } finally {
      setTimeout(() => (busy.current = false), 2500);
    }
  }

  const resultUi =
    result &&
    {
      ok: { cls: "border-success bg-success/15 text-success", title: "LIBERADO" },
      used: { cls: "border-destructive bg-destructive/15 text-destructive", title: "JÁ UTILIZADO" },
      unpaid: { cls: "border-destructive bg-destructive/15 text-destructive", title: "NÃO PAGO" },
      invalid: {
        cls: "border-destructive bg-destructive/15 text-destructive",
        title: "QR INVÁLIDO",
      },
    }[result.result];

  const paid = orders.filter((o) => o.status === "paid");
  const people = paid.reduce((s, o) => s + o.quantity, 0);
  const inside = paid.filter((o) => o.used_at).reduce((s, o) => s + o.quantity, 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-3">
          <div className="overflow-hidden rounded-lg border-2 border-primary">
            <Suspense fallback={<div className="aspect-square" />}>
              <Scanner onScan={(codes) => codes[0] && verify(codes[0].rawValue)} />
            </Suspense>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              verify(manual);
            }}
            className="flex gap-2"
          >
            <Input
              value={manual}
              onChange={(e) => setManual(e.target.value)}
              placeholder="Código manual"
            />
            <button className="rounded-md bg-primary px-4 font-bold text-primary-foreground">
              Verificar
            </button>
          </form>
        </div>
        <div
          className={cn(
            "flex min-h-64 flex-col items-center justify-center rounded-lg border-2 p-6 text-center",
            resultUi?.cls ?? "border-border",
          )}
        >
          {!result && (
            <p className="text-muted-foreground">Aponte a câmera para o QR Code do cliente.</p>
          )}
          {result && resultUi && (
            <>
              <p className="font-display text-4xl font-black">{resultUi.title}</p>
              {"order" in result && result.order && (
                <div className="mt-4 text-foreground">
                  <p className="text-xl font-bold">{result.order.full_name}</p>
                  <p className="text-sm text-muted-foreground">
                    {describeOrder(result.order)} · {result.order.quantity} pessoa(s)
                  </p>
                  {result.order.cpf && (
                    <p className="text-sm text-muted-foreground">
                      CPF ***.{result.order.cpf.slice(3, 6)}.{result.order.cpf.slice(6, 9)}-**
                    </p>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Stat label="Pedidos pagos" value={paid.length} />
        <Stat label="Na festa" value={`${inside} / ${people}`} />
        <Stat label="Receita" value={formatBRL(paid.reduce((s, o) => s + o.amount_cents, 0))} />
      </div>
    </div>
  );
}

const methodLabel = (o: Order) =>
  o.payment_method === "manual"
    ? o.capture_method === "whatsapp"
      ? "WhatsApp"
      : o.capture_method === "afiliado"
        ? "Cortesia afiliado"
        : "Grátis"
    : o.payment_method === "infinitepay"
      ? o.capture_method === "credit_card"
        ? "Cartão"
        : o.capture_method === "pix"
          ? "Pix"
          : "InfinitePay"
      : o.payment_method.toUpperCase();

function OrdersTable({ orders, error }: { orders: Order[]; error: Error | null }) {
  const ev = useEvent();
  const qc = useQueryClient();
  const cancel = useServerFn(cancelOrder);
  const recheck = useServerFn(recheckPayment);
  const markPaid = useServerFn(markOrderPaid);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"all" | "paid" | "pending" | "cancelled">("all");
  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    const digits = term.replace(/\D/g, "");
    return orders.filter(
      (o) =>
        (status === "all" || o.status === status) &&
        (!term ||
          o.full_name.toLowerCase().includes(term) ||
          o.email.toLowerCase().includes(term) ||
          (digits &&
            (o.cpf.includes(digits) || (o.phone ?? "").replace(/\D/g, "").includes(digits)))),
    );
  }, [orders, q, status]);

  const link = (o: Order) => `${window.location.origin}/pedido/${o.id}`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-60 flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por nome, e-mail, CPF ou celular"
            className="pl-9"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as typeof status)}
          className="h-10 rounded-md border bg-background px-3 text-sm"
          aria-label="Filtrar por status"
        >
          <option value="all">Todos</option>
          <option value="paid">Pagos</option>
          <option value="pending">Pendentes</option>
          <option value="cancelled">Cancelados</option>
        </select>
      </div>
      {error && (
        <p
          role="alert"
          className="rounded-md border border-destructive p-4 text-sm text-destructive"
        >
          Não foi possível carregar os pedidos: {error.message}
        </p>
      )}
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[960px] text-sm">
          <thead className="bg-card text-left text-muted-foreground">
            <tr>
              <th className="p-3">Nome</th>
              <th className="p-3">Contato</th>
              <th className="p-3">Ingresso</th>
              <th className="p-3">Valor</th>
              <th className="p-3">Pagamento</th>
              <th className="p-3">Status</th>
              <th className="p-3">
                <span className="sr-only">Ações</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((o) => (
              <tr key={o.id} className="border-t align-top">
                <td className="p-3">
                  <p className="font-bold">{o.full_name}</p>
                  {o.cpf && (
                    <p className="text-xs text-muted-foreground">
                      {o.cpf.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4")}
                    </p>
                  )}
                </td>
                <td className="p-3">
                  {o.email && <p>{o.email}</p>}
                  {o.phone && <p className="text-xs text-muted-foreground">{o.phone}</p>}
                </td>
                <td className="p-3">{describeOrder(o)}</td>
                <td className="p-3">{formatBRL(o.amount_cents)}</td>
                <td className="p-3">
                  {methodLabel(o)}
                  {o.receipt_url && (
                    <a
                      href={o.receipt_url}
                      target="_blank"
                      rel="noreferrer"
                      className="block text-xs underline"
                    >
                      comprovante
                    </a>
                  )}
                </td>
                <td className="p-3">
                  {o.used_at
                    ? "Entrou"
                    : o.status === "paid"
                      ? "Pago"
                      : o.status === "pending"
                        ? "Pendente"
                        : "Cancelado"}
                  {o.status === "pending" && o.notes && (
                    <p className="mt-1 max-w-56 break-words text-[11px] text-muted-foreground">
                      {o.notes}
                    </p>
                  )}
                </td>
                <td className="p-3">
                  <div className="flex flex-wrap justify-end gap-2">
                    <a
                      href={`/pedido/${o.id}`}
                      target="_blank"
                      rel="noreferrer"
                      title="Abrir o ingresso (QR Code e PDF)"
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-bold"
                    >
                      <Ticket className="h-3.5 w-3.5" /> Ver ingresso
                    </a>
                    {o.status === "pending" && o.has_payment_data && (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            const { result } = await recheck({ data: { id: o.id } });
                            await qc.invalidateQueries({ queryKey: ["orders"] });
                            toast[
                              result === "paid" || result === "already_paid" ? "success" : "warning"
                            ](
                              result === "paid" || result === "already_paid"
                                ? "Pagamento confirmado. QR Code liberado."
                                : result === "not_paid"
                                  ? "A InfinitePay ainda não confirma este pagamento."
                                  : result === "amount_mismatch"
                                    ? "O valor pago não confere com o pedido."
                                    : "Sem dados do pagamento para verificar.",
                            );
                          } catch (error) {
                            toast.error(
                              error instanceof Error ? error.message : "Falha ao verificar.",
                            );
                          }
                        }}
                        className="h-9 rounded-full border border-primary px-3 text-xs font-bold text-primary"
                      >
                        Verificar na InfinitePay
                      </button>
                    )}
                    {o.status === "pending" && (
                      <button
                        type="button"
                        onClick={async () => {
                          if (
                            !window.confirm(
                              `Marcar o pedido de ${o.full_name} (${formatBRL(o.amount_cents)}) como pago? Confira antes no app da InfinitePay. O QR Code passa a valer na hora.`,
                            )
                          )
                            return;
                          try {
                            await markPaid({ data: { id: o.id } });
                            await qc.invalidateQueries({ queryKey: ["orders"] });
                            toast.success("Pedido marcado como pago.");
                          } catch (error) {
                            toast.error(
                              error instanceof Error ? error.message : "Falha ao marcar.",
                            );
                          }
                        }}
                        className="h-9 rounded-full bg-primary px-3 text-xs font-bold text-primary-foreground"
                      >
                        Marcar como pago
                      </button>
                    )}
                    {o.status === "paid" && o.phone && (
                      <a
                        href={whatsappLink(
                          o.phone,
                          `Oi, ${o.full_name.split(" ")[0]}! Seu ingresso da ${ev.title}: ${link(o)}`,
                        )}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Enviar ingresso de ${o.full_name} no WhatsApp`}
                        title="Enviar ingresso no WhatsApp"
                        className="grid h-9 w-9 place-items-center rounded-full border text-success"
                      >
                        <MessageCircle className="h-4 w-4" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={async () => {
                        const aviso = o.used_at
                          ? `Este QR Code já passou na entrada. Apagar mesmo o pedido de ${o.full_name}? Ele sai do faturamento e do painel. Não dá para desfazer.`
                          : `Apagar o pedido de ${o.full_name}? Ele some do sistema e o QR Code deixa de valer. Não dá para desfazer.`;
                        if (!window.confirm(aviso)) return;
                        try {
                          await cancel({ data: { id: o.id } });
                          await qc.invalidateQueries({ queryKey: ["orders"] });
                          toast.success("Pedido apagado.");
                        } catch (error) {
                          toast.error(
                            `Não deu para apagar: ${error instanceof Error ? error.message : "erro desconhecido"}. Entre de novo no painel e tente outra vez.`,
                          );
                        }
                      }}
                      className="h-9 rounded-full border px-3 text-xs text-muted-foreground"
                    >
                      Apagar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!filtered.length && !error && (
              <tr>
                <td colSpan={7} className="p-6 text-center text-muted-foreground">
                  Nenhum pedido encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <p className="text-xs uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-2xl font-bold text-primary">{value}</p>
    </div>
  );
}
