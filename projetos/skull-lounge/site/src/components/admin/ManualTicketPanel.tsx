import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { refreshAdminData } from "@/lib/admin-refresh";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Copy, ExternalLink, MessageCircle, Minus, Plus, Ticket } from "lucide-react";
import { issueManualTicket } from "@/lib/orders.functions";
import { listAffiliates } from "@/lib/affiliates.functions";
import { listAdminTicketTypes } from "@/lib/ticket-types.functions";
import {
  MAX_MANUAL_PER_ORDER,
  cartCount,
  cartTotal,
  centsToInput,
  formatBRL,
  maskCPF,
  maskPhone,
  parseBRLToCents,
  whatsappLink,
} from "@/lib/tickets";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { adminTicketTypesKey } from "./TicketTypesPanel";

type Issued = {
  id: string;
  url: string;
  name: string;
  phone: string;
  eventTitle: string;
  summary: string;
};

export function ManualTicketPanel() {
  const qc = useQueryClient();
  const load = useServerFn(listAdminTicketTypes);
  const issue = useServerFn(issueManualTicket);
  const { data: categories = [] } = useQuery({
    queryKey: adminTicketTypesKey,
    queryFn: () => load(),
  });
  const [qty, setQty] = useState<Record<string, number>>({});
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [cpf, setCpf] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const loadAffiliates = useServerFn(listAffiliates);
  const { data: affiliateList = [] } = useQuery({
    queryKey: ["affiliates"],
    queryFn: () => loadAffiliates(),
  });
  // Vindo do botão "Registrar venda pelo WhatsApp" do afiliado (#emitir?afiliado=<id>).
  const [affiliateId, setAffiliateId] = useState(() =>
    typeof window === "undefined"
      ? ""
      : (new URLSearchParams(window.location.hash.split("?")[1] ?? "").get("afiliado") ?? ""),
  );
  const [amount, setAmount] = useState("0,00");
  const [amountTouched, setAmountTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [issued, setIssued] = useState<Issued | null>(null);

  const items = categories
    .filter((c) => (qty[c.id] ?? 0) > 0)
    .map((c) => ({ type: c.id, qty: qty[c.id] ?? 0 }));
  const count = cartCount(items);
  const suggested = cartTotal(items, categories);

  useEffect(() => {
    if (!amountTouched) setAmount(centsToInput(suggested));
  }, [suggested, amountTouched]);

  const message = (i: Issued) =>
    `Oi, ${i.name.split(" ")[0]}! Aqui está seu ingresso da ${i.eventTitle} (${i.summary}). ` +
    `Abra o link e apresente o QR Code na entrada: ${i.url}`;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const cents = parseBRLToCents(amount);
    if (cents === null) {
      toast.error("Valor recebido inválido.");
      return;
    }
    if (!count) {
      toast.error("Escolha pelo menos um ingresso.");
      return;
    }
    setBusy(true);
    try {
      const result = await issue({
        data: {
          full_name: name,
          phone,
          cpf: cpf || undefined,
          email,
          items,
          amount_cents: cents,
          notes,
          affiliate_id: affiliateId || undefined,
        },
      });
      await qc.invalidateQueries({ queryKey: ["affiliates"] });
      const summary = items
        .map((i) => `${i.qty}x ${categories.find((c) => c.id === i.type)?.name ?? ""}`)
        .join(", ");
      setIssued({
        id: result.id,
        url: result.url,
        name,
        phone,
        eventTitle: result.event_title,
        summary,
      });
      await refreshAdminData(qc);
      toast.success("Ingresso emitido.");
      setQty({});
      setName("");
      setPhone("");
      setCpf("");
      setEmail("");
      setNotes("");
      setAmountTouched(false);
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "Não foi possível emitir.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <form onSubmit={submit} className="min-w-0 space-y-6 rounded-lg border bg-card p-5 md:p-6">
        <div>
          <h2 className="text-2xl font-bold">Emitir ingresso</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Para quem pagou direto com vocês pelo WhatsApp. O ingresso já sai pago, com QR Code que
            o check-in do painel reconhece, e entra nos relatórios.
          </p>
        </div>

        <fieldset className="space-y-2">
          <legend className="mb-2 text-sm font-bold">Ingressos</legend>
          <div className="divide-y rounded-md border">
            {categories.map((c) => (
              <div key={c.id} className="flex items-center gap-3 p-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">
                    {c.name}{" "}
                    {!c.active && (
                      <span className="text-xs font-normal text-muted-foreground">
                        (oculto no site)
                      </span>
                    )}
                  </p>
                  <p className="text-sm text-muted-foreground">{formatBRL(c.price_cents)}</p>
                </div>
                <button
                  type="button"
                  aria-label={`Remover ${c.name}`}
                  disabled={!qty[c.id]}
                  onClick={() => setQty((q) => ({ ...q, [c.id]: Math.max(0, (q[c.id] ?? 0) - 1) }))}
                  className="grid h-10 w-10 place-items-center rounded-full border disabled:opacity-30"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-6 text-center font-bold tabular-nums">{qty[c.id] ?? 0}</span>
                <button
                  type="button"
                  aria-label={`Adicionar ${c.name}`}
                  disabled={count >= MAX_MANUAL_PER_ORDER}
                  onClick={() => setQty((q) => ({ ...q, [c.id]: (q[c.id] ?? 0) + 1 }))}
                  className="grid h-10 w-10 place-items-center rounded-full border border-primary text-primary disabled:opacity-30"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            ))}
            {!categories.length && (
              <p className="p-3 text-sm text-muted-foreground">
                Cadastre uma categoria na aba Ingressos.
              </p>
            )}
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="mt-name">Nome completo</Label>
            <Input
              id="mt-name"
              required
              minLength={3}
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="mt-phone">WhatsApp</Label>
            <Input
              id="mt-phone"
              required
              inputMode="tel"
              placeholder="(64) 99999-9999"
              value={phone}
              onChange={(e) => setPhone(maskPhone(e.target.value))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="mt-amount">Valor recebido (R$)</Label>
            <Input
              id="mt-amount"
              inputMode="decimal"
              required
              value={amount}
              onChange={(e) => {
                setAmountTouched(true);
                setAmount(e.target.value);
              }}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="mt-cpf">CPF (opcional)</Label>
            <Input
              id="mt-cpf"
              inputMode="numeric"
              value={cpf}
              onChange={(e) => setCpf(maskCPF(e.target.value))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="mt-email">E-mail (opcional)</Label>
            <Input
              id="mt-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="mt-affiliate">Vendido por afiliado (opcional)</Label>
            <select
              id="mt-affiliate"
              value={affiliateId}
              onChange={(e) => setAffiliateId(e.target.value)}
              className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            >
              <option value="">Nenhum (venda direta da Skull)</option>
              {affiliateList.map((affiliate) => (
                <option key={affiliate.id} value={affiliate.id}>
                  {affiliate.name} · {affiliate.progress.paidTickets} vendido(s)
                </option>
              ))}
            </select>
            <p className="text-xs text-muted-foreground">
              Os ingressos pagos desta venda contam para a cortesia do afiliado.
            </p>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="mt-notes">Observação interna (opcional)</Label>
            <Input
              id="mt-notes"
              maxLength={300}
              placeholder="Ex.: Pix recebido às 21h na conta da Skull"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>

        <button
          disabled={busy || !count}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary font-bold text-primary-foreground disabled:opacity-40"
        >
          <Ticket className="h-4 w-4" />{" "}
          {busy ? "Emitindo..." : `Emitir ${count || ""} ingresso(s)`}
        </button>
      </form>

      <div className="min-w-0">
        {issued ? (
          <div className="space-y-4 rounded-lg border border-success/50 bg-card p-5">
            <p className="text-xs font-bold uppercase tracking-widest text-success">
              Ingresso pronto
            </p>
            <p className="font-display text-xl font-bold">{issued.name}</p>
            <p className="text-sm text-muted-foreground">{issued.summary}</p>
            <a
              href={whatsappLink(issued.phone, message(issued))}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#1f8f4e] font-bold text-white"
            >
              <MessageCircle className="h-4 w-4" /> Enviar no WhatsApp
            </a>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(message(issued));
                  toast.success("Mensagem copiada.");
                }}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full border text-sm font-bold"
              >
                <Copy className="h-4 w-4" /> Copiar texto
              </button>
              <a
                href={issued.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full border text-sm font-bold"
              >
                <ExternalLink className="h-4 w-4" /> Ver ingresso
              </a>
            </div>
            <p className="break-all text-xs text-muted-foreground">{issued.url}</p>
          </div>
        ) : (
          <div className="rounded-lg border border-dashed p-5 text-sm text-muted-foreground">
            Depois de emitir, aparece aqui o botão para mandar o link do ingresso direto no WhatsApp
            da pessoa. O link abre o QR Code e o PDF do ingresso.
          </div>
        )}
      </div>
    </div>
  );
}
