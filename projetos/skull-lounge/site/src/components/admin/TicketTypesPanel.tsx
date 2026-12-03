import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, Plus, Save, Trash2, X } from "lucide-react";
import {
  deleteTicketType,
  listAdminTicketTypes,
  saveTicketType,
} from "@/lib/ticket-types.functions";
import { centsToInput, formatBRL, parseBRLToCents, type TicketTone } from "@/lib/tickets";
import { ticketTypesQueryKey } from "@/lib/use-event";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

type Draft = {
  id?: string;
  name: string;
  description: string;
  price: string;
  tone: TicketTone;
  active: boolean;
  sort_order: number;
};

const toneLabel: Record<TicketTone, string> = {
  male: "Só homens",
  female: "Só mulheres",
  neutral: "Todos",
};
const toneDot = { male: "bg-male", female: "bg-female", neutral: "bg-primary" } as const;

export const adminTicketTypesKey = ["admin-ticket-types"];

export function TicketTypesPanel() {
  const qc = useQueryClient();
  const load = useServerFn(listAdminTicketTypes);
  const save = useServerFn(saveTicketType);
  const remove = useServerFn(deleteTicketType);
  const {
    data: rows = [],
    isPending,
    error,
  } = useQuery({
    queryKey: adminTicketTypesKey,
    queryFn: () => load(),
  });
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);

  async function refresh() {
    await Promise.all([
      qc.invalidateQueries({ queryKey: adminTicketTypesKey }),
      qc.invalidateQueries({ queryKey: ticketTypesQueryKey }),
    ]);
  }

  async function persist(next: Draft) {
    const price = parseBRLToCents(next.price);
    if (price === null) {
      toast.error("Preço inválido. Use 0 para grátis.");
      return false;
    }
    setBusy(true);
    try {
      await save({
        data: {
          id: next.id,
          name: next.name,
          description: next.description,
          price_cents: price,
          tone: next.tone,
          active: next.active,
          sort_order: next.sort_order,
        },
      });
      await refresh();
      return true;
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "Não foi possível salvar.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (!rows[index] || !rows[target]) return;
    const ordered = [...rows];
    [ordered[index], ordered[target]] = [ordered[target]!, ordered[index]!];
    setBusy(true);
    try {
      await Promise.all(
        ordered.map((row, i) =>
          row.sort_order === i ? null : save({ data: { ...row, sort_order: i } }),
        ),
      );
      await refresh();
    } catch {
      toast.error("Não foi possível reordenar.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Ingressos à venda</h2>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            Cada categoria vira uma opção no site e no checkout da InfinitePay. Mudou o preço aqui,
            muda na hora para quem for comprar. Pedidos já feitos guardam o preço que foi pago.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setDraft({
              name: "",
              description: "",
              price: "0,00",
              tone: "neutral",
              active: true,
              sort_order: rows.length,
            })
          }
          className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 font-bold text-primary-foreground"
        >
          <Plus className="h-4 w-4" /> Nova categoria
        </button>
      </div>

      {draft && (
        <DraftForm
          draft={draft}
          busy={busy}
          onChange={setDraft}
          onCancel={() => setDraft(null)}
          onSubmit={async () => {
            if (await persist(draft)) {
              toast.success(draft.id ? "Categoria atualizada." : "Categoria criada.");
              setDraft(null);
            }
          }}
        />
      )}

      {isPending && <p className="text-muted-foreground">Carregando...</p>}
      {error && (
        <p role="alert" className="text-destructive">
          Não foi possível carregar: {error.message}
        </p>
      )}
      {!isPending && rows.length === 0 && (
        <p className="rounded-lg border border-dashed p-6 text-muted-foreground">
          Nenhuma categoria ainda. Crie a primeira para abrir as vendas.
        </p>
      )}

      <ul className="divide-y rounded-lg border bg-card">
        {rows.map((row, index) => (
          <li
            key={row.id}
            className={cn(
              "grid gap-3 p-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center",
              !row.active && "opacity-60",
            )}
          >
            <div className="flex min-w-0 items-start gap-3">
              <span
                aria-hidden="true"
                className={cn("mt-1.5 h-3 w-3 shrink-0 rounded-full", toneDot[row.tone])}
              />
              <div className="min-w-0">
                <p className="font-bold">
                  {row.name}{" "}
                  <span className="font-display text-primary">{formatBRL(row.price_cents)}</span>
                </p>
                {row.description && (
                  <p className="text-sm text-muted-foreground">{row.description}</p>
                )}
                <p className="mt-1 text-xs text-muted-foreground">
                  {row.active ? "À venda" : "Oculto do site"} · {row.sold} vendido(s)
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="mr-2 flex items-center gap-2 text-sm">
                <Switch
                  checked={row.active}
                  disabled={busy}
                  onCheckedChange={async (active) => {
                    if (await persist({ ...row, price: centsToInput(row.price_cents), active }))
                      toast.success(
                        active ? `${row.name} voltou para o site.` : `${row.name} saiu do site.`,
                      );
                  }}
                  aria-label={`À venda: ${row.name}`}
                />
                À venda
              </label>
              <IconButton
                label="Subir"
                disabled={busy || index === 0}
                onClick={() => move(index, -1)}
              >
                <ArrowUp className="h-4 w-4" />
              </IconButton>
              <IconButton
                label="Descer"
                disabled={busy || index === rows.length - 1}
                onClick={() => move(index, 1)}
              >
                <ArrowDown className="h-4 w-4" />
              </IconButton>
              <button
                type="button"
                onClick={() => setDraft({ ...row, price: centsToInput(row.price_cents) })}
                className="h-10 rounded-full border px-4 text-sm font-bold"
              >
                Editar
              </button>
              <IconButton
                label={`Excluir ${row.name}`}
                disabled={busy}
                onClick={async () => {
                  const warn = row.sold
                    ? `\n\nJá existem ${row.sold} vendidos. Os pedidos continuam válidos; só a categoria some do site.`
                    : "";
                  if (!window.confirm(`Excluir a categoria "${row.name}"?${warn}`)) return;
                  try {
                    await remove({ data: { id: row.id } });
                    await refresh();
                    toast.success("Categoria excluída.");
                  } catch {
                    toast.error("Não foi possível excluir.");
                  }
                }}
              >
                <Trash2 className="h-4 w-4" />
              </IconButton>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DraftForm({
  draft,
  busy,
  onChange,
  onCancel,
  onSubmit,
}: {
  draft: Draft;
  busy: boolean;
  onChange: (d: Draft) => void;
  onCancel: () => void;
  onSubmit: () => void;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="space-y-4 rounded-lg border border-primary/40 bg-card p-5"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg font-bold">
          {draft.id ? "Editar categoria" : "Nova categoria"}
        </h3>
        <button
          type="button"
          aria-label="Fechar"
          onClick={onCancel}
          className="p-2 text-muted-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_160px]">
        <div className="space-y-2">
          <Label htmlFor="tt-name">Nome</Label>
          <Input
            id="tt-name"
            required
            minLength={2}
            maxLength={60}
            placeholder="Ingresso Homem, Camarote, Lote 2..."
            value={draft.name}
            onChange={(e) => onChange({ ...draft, name: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="tt-price">Preço (R$)</Label>
          <Input
            id="tt-price"
            inputMode="decimal"
            required
            value={draft.price}
            onChange={(e) => onChange({ ...draft, price: e.target.value })}
          />
          <p className="text-xs text-muted-foreground">0 = grátis</p>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="tt-desc">Descrição curta (opcional)</Label>
        <Input
          id="tt-desc"
          maxLength={160}
          value={draft.description}
          onChange={(e) => onChange({ ...draft, description: e.target.value })}
        />
        <p className="text-xs text-muted-foreground">
          Não escreva o valor aqui: o preço aparece sozinho em todo o site a partir do campo Preço.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <fieldset className="flex flex-wrap gap-3">
          <legend className="mb-2 text-sm font-medium">Quem pode comprar</legend>
          {(Object.keys(toneLabel) as TicketTone[]).map((tone) => (
            <label key={tone} className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="tt-tone"
                checked={draft.tone === tone}
                onChange={() => onChange({ ...draft, tone })}
              />
              <span aria-hidden="true" className={cn("h-3 w-3 rounded-full", toneDot[tone])} />
              {toneLabel[tone]}
            </label>
          ))}
        </fieldset>
        <label className="flex items-center gap-2 text-sm">
          <Switch
            checked={draft.active}
            onCheckedChange={(active) => onChange({ ...draft, active })}
          />
          À venda no site
        </label>
      </div>
      <button
        disabled={busy}
        className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 font-bold text-primary-foreground disabled:opacity-50"
      >
        <Save className="h-4 w-4" /> {busy ? "Salvando..." : "Salvar"}
      </button>
    </form>
  );
}

function IconButton({
  label,
  children,
  ...props
}: { label: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...props}
      className="grid h-10 w-10 place-items-center rounded-full border disabled:opacity-30"
    >
      {children}
    </button>
  );
}
