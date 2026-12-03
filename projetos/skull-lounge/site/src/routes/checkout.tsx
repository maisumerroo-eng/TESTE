import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { ArrowLeft, CreditCard, Lock, Minus, Plus, UserRound } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  MAX_PER_ORDER,
  cartCount,
  cartTotal,
  formatBRL,
  isValidCPF,
  maskCPF,
  maskPhone,
  parseCart,
  PRICE_CHANGED,
  allowedFor,
} from "@/lib/tickets";
import { createOrder, startCheckout } from "@/lib/orders.functions";
import { cn } from "@/lib/utils";
import { ticketTypesQueryKey, useEvent, useTicketTypes } from "@/lib/use-event";
import { meQueryKey, useMe } from "@/lib/use-me";
import { savedAffiliate } from "@/lib/affiliate-ref";
import { registerCustomer, type Gender } from "@/lib/customer.functions";
import { GenderPicker } from "@/components/GenderPicker";
import { formatDateParts } from "@/lib/dates";
import { toneBar } from "@/components/TicketBox";
import { BrandLoader, FadeImage, Skeleton } from "@/components/loading";

export const Route = createFileRoute("/checkout")({
  validateSearch: z.object({
    itens: z.string().max(400).optional().catch(undefined),
    af: z
      .string()
      .regex(/^[A-Z0-9-]{4,32}$/i)
      .optional()
      .catch(undefined),
  }),
  head: () => ({
    meta: [
      { title: "Finalizar compra · SKULL LOUNGE" },
      { name: "description", content: "Finalize a compra do seu ingresso Skull." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Checkout,
});

function Checkout() {
  const ev = useEvent();
  const { data: allCategories = [], isPending } = useTicketTypes();
  const { data: me, isPending: mePending } = useMe();
  // Memorizado: uma lista nova a cada render dispararia o efeito de pré-seleção sem parar.
  const [gender, setGender] = useState<Gender | "">("");
  const effectiveGender = me?.gender || gender || undefined;
  const categories = useMemo(
    () => allCategories.filter(allowedFor(effectiveGender)),
    [allCategories, effectiveGender],
  );
  const { itens, af: afFromUrl } = Route.useSearch();
  // Código do afiliado: o da URL ou o guardado quando a pessoa abriu o link antes (30 dias).
  const [af, setAf] = useState<string | undefined>(afFromUrl);
  useEffect(() => {
    setAf(afFromUrl ?? savedAffiliate());
  }, [afFromUrl]);
  // Volta para o mesmo carrinho e com o mesmo código de afiliado (senão a indicação se perde no login).
  const voltarParams = new URLSearchParams({ ...(itens ? { itens } : {}), ...(af ? { af } : {}) });
  const voltar = `/checkout${voltarParams.size ? `?${voltarParams.toString()}` : ""}`;
  const navigate = useNavigate();
  const create = useServerFn(createOrder);
  const openCheckout = useServerFn(startCheckout);
  const register = useServerFn(registerCustomer);
  const queryClient = useQueryClient();
  const [qty, setQty] = useState<Record<string, number>>(() =>
    Object.fromEntries(parseCart(itens).map((i) => [i.type, i.qty])),
  );
  const [cpf, setCpf] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  // Conta logada: preenche CPF e WhatsApp do perfil (sem apagar o que a pessoa já digitou).
  useEffect(() => {
    if (!me) return;
    setCpf((current) => current || maskCPF(me.cpf));
    setPhone((current) => current || maskPhone(me.phone));
  }, [me]);

  // Voltou da InfinitePay pelo "voltar" do navegador: a página vem do cache com o botão travado
  // em "Abrindo pagamento...". Destrava para a pessoa poder tentar de novo.
  useEffect(() => {
    const reset = () => setLoading(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  // Sem carrinho na URL: pré-seleciona 1 do primeiro ingresso disponível.
  useEffect(() => {
    if (!categories.length) return;
    setQty((current) => {
      const valid = Object.fromEntries(
        Object.entries(current).filter(([id]) => categories.some((c) => c.id === id)),
      );
      if (Object.values(valid).some((q) => q > 0)) return valid;
      return { [categories[0]!.id]: 1 };
    });
  }, [categories]);

  const items = categories
    .filter((c) => (qty[c.id] ?? 0) > 0)
    .map((c) => ({ type: c.id, qty: qty[c.id] ?? 0 }));
  const count = cartCount(items);
  const total = cartTotal(items, categories);
  const change = (id: string, d: number) =>
    setQty((q) => {
      const current = q[id] ?? 0;
      if ((d > 0 && count >= MAX_PER_ORDER) || (d < 0 && count <= 1 && current > 0)) return q;
      return { ...q, [id]: Math.max(0, current + d) };
    });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (cpf && !isValidCPF(cpf)) {
      toast.error("Confira o CPF.");
      return;
    }
    if (!count) {
      toast.error("Escolha pelo menos um ingresso.");
      return;
    }
    const password = String(f.get("password") ?? "");
    if (!me && !gender) {
      toast.error("Escolha se você é homem ou mulher.");
      return;
    }
    if (!me && password.length < 8) {
      toast.error("Crie uma senha com pelo menos 8 caracteres.");
      return;
    }
    setLoading(true);
    let orderId: string | undefined;
    try {
      if (!me) {
        // Conta criada automaticamente com os dados do checkout (e já fica logada).
        try {
          const created = await register({
            data: {
              name: String(f.get("name")),
              email: String(f.get("email")),
              password,
              phone,
              cpf,
              gender: gender as Gender,
            },
          });
          queryClient.setQueryData(meQueryKey, created);
        } catch (error) {
          setLoading(false);
          const message = error instanceof Error ? error.message : "";
          toast.error(
            message.startsWith("Já existe uma conta")
              ? "Já existe uma conta com este e-mail. Entre com a sua senha para continuar."
              : message || "Não foi possível criar sua conta.",
            { duration: 8000 },
          );
          return;
        }
      }
      const { id, free } = await create({
        data: {
          full_name: String(f.get("name")),
          email: String(f.get("email")),
          phone,
          cpf,
          items,
          affiliate_code: af,
          expected_total_cents: total,
        },
      });
      orderId = id;
      if (free) {
        navigate({ to: "/pedido/$id", params: { id } });
        return;
      }
      const { url } = await openCheckout({ data: { id } });
      window.location.href = url;
    } catch (error) {
      setLoading(false);
      const message = error instanceof Error ? error.message : "";
      if (message.startsWith(PRICE_CHANGED)) {
        // O painel mudou o preço enquanto a pessoa preenchia: mostra o valor novo antes de cobrar.
        await queryClient.invalidateQueries({ queryKey: ticketTypesQueryKey });
        toast.warning(message, { duration: 8000 });
        return;
      }
      if (orderId) {
        toast.error(
          message || "Pedido salvo, mas o pagamento não abriu. Tente pela página do pedido.",
        );
        navigate({ to: "/pedido/$id", params: { id: orderId } });
        return;
      }
      toast.error(message || "Confira seus dados e tente novamente.");
    }
  }

  return (
    <div className="min-h-screen">
      {loading && (
        <BrandLoader
          fullscreen
          title="Abrindo pagamento seguro"
          detail="Estamos criando seu pedido e levando você ao checkout da InfinitePay."
        />
      )}
      <SiteHeader />
      <main className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)] gap-8 px-4 pb-20 pt-24 md:grid-cols-[minmax(0,1fr)_340px] md:pt-28">
        <div className="md:col-span-2">
          <Link
            to="/ingressos"
            className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Voltar para a festa
          </Link>
        </div>
        <form
          onSubmit={onSubmit}
          className="min-w-0 space-y-8 rounded-lg border bg-card p-5 md:p-8"
        >
          <h1 className="text-2xl font-bold md:text-3xl">Seus dados</h1>
          {!me && !mePending && (
            <div className="space-y-4">
              <p className="rounded-md border border-dashed px-4 py-3 text-sm text-muted-foreground">
                Sua conta é criada automaticamente com estes dados, e o ingresso fica salvo nela. Já
                tem conta?{" "}
                <Link
                  to="/conta"
                  search={{ voltar }}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center font-bold text-primary"
                >
                  Entrar
                </Link>
                {" · "}
                <Link
                  to="/conta"
                  search={{ voltar }}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center font-bold text-primary"
                >
                  Prefiro criar a conta antes
                </Link>
              </p>
              <GenderPicker value={gender} onChange={setGender} />
            </div>
          )}

          <fieldset className="space-y-3">
            <legend className="mb-3 text-sm font-bold">Ingressos</legend>
            {isPending && (
              <div className="space-y-2" aria-label="Carregando ingressos">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            )}
            <div className="divide-y rounded-md border">
              {categories.map((c) => (
                <div key={c.id} className="flex items-center gap-3 p-3">
                  <span aria-hidden="true" className={cn("h-10 w-1 shrink-0", toneBar[c.tone])} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{c.name}</p>
                    <p className="text-sm text-muted-foreground">{formatBRL(c.price_cents)}</p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Remover ${c.name}`}
                    onClick={() => change(c.id, -1)}
                    disabled={!qty[c.id]}
                    className="grid h-11 w-11 place-items-center rounded-full border disabled:opacity-30"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-5 text-center font-bold tabular-nums">{qty[c.id] ?? 0}</span>
                  <button
                    type="button"
                    aria-label={`Adicionar ${c.name}`}
                    onClick={() => change(c.id, 1)}
                    disabled={count >= MAX_PER_ORDER}
                    className="grid h-11 w-11 place-items-center rounded-full border border-primary text-primary disabled:opacity-30"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              O grupo todo entra com um único QR Code, no nome de quem compra.
            </p>
          </fieldset>

          {me && (
            <p className="flex items-center gap-2 rounded-md border bg-secondary/40 px-4 py-3 text-sm">
              <UserRound className="h-4 w-4 shrink-0 text-primary" />
              Comprando como <b className="truncate">{me.name}</b>. O ingresso fica salvo em Minha
              conta.
            </p>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="name">Nome completo</Label>
              <Input
                key={`name-${me?.id ?? "anon"}`}
                defaultValue={me?.name ?? ""}
                id="name"
                name="name"
                autoComplete="name"
                required
                minLength={3}
                maxLength={100}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cpf">CPF (opcional)</Label>
              <Input
                id="cpf"
                inputMode="numeric"
                placeholder="000.000.000-00"
                value={cpf}
                onChange={(e) => setCpf(maskCPF(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">WhatsApp</Label>
              <Input
                id="phone"
                inputMode="tel"
                autoComplete="tel"
                placeholder="(64) 99999-9999"
                value={phone}
                onChange={(e) => setPhone(maskPhone(e.target.value))}
                required
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                key={`email-${me?.id ?? "anon"}`}
                defaultValue={me?.email ?? ""}
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={255}
              />
            </div>
            {!me && (
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="password">Crie uma senha</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Mínimo de 8 caracteres. É com ela que você entra para ver seus ingressos.
                </p>
              </div>
            )}
          </div>

          {total > 0 && (
            <div className="flex gap-3 rounded-md border border-primary/40 bg-primary/5 p-4 text-sm">
              <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <p className="text-muted-foreground">
                Você vai para o checkout da <b className="text-foreground">InfinitePay</b> pagar com
                Pix ou cartão. Assim que o pagamento cair, volta para cá com o QR Code liberado.
              </p>
            </div>
          )}

          <button
            disabled={loading || !count || !ev.salesOpen}
            className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-primary font-bold text-primary-foreground transition hover:brightness-110 disabled:opacity-40"
          >
            {loading ? (
              "Abrindo pagamento..."
            ) : !ev.salesOpen ? (
              "Vendas encerradas"
            ) : total === 0 ? (
              "Garantir ingresso grátis"
            ) : (
              <>
                <Lock className="h-4 w-4" /> Pagar {formatBRL(total)}
              </>
            )}
          </button>
        </form>

        <aside className="h-fit min-w-0 overflow-hidden rounded-lg border bg-card md:sticky md:top-24">
          <img src={ev.cover} alt="" className="aspect-[16/9] w-full object-cover" />
          <div className="p-6">
            <p className="font-display text-xl font-bold">{ev.title}</p>
            <p className="text-sm text-muted-foreground">
              {[ev.venue, ev.time].filter(Boolean).join(" · ")}
            </p>
            <p className="mt-1 text-sm first-letter:uppercase text-muted-foreground">
              {formatDateParts(ev.date).long}
            </p>
            <ul className="mt-5 space-y-1 text-sm">
              {items.map((i) => {
                const c = categories.find((x) => x.id === i.type);
                return (
                  <li key={i.type} className="flex justify-between gap-2">
                    <span>
                      {i.qty}x {c?.name}
                    </span>
                    <span className="text-muted-foreground">
                      {formatBRL((c?.price_cents ?? 0) * i.qty)}
                    </span>
                  </li>
                );
              })}
            </ul>
            <div className="my-4 border-t border-dashed" />
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-muted-foreground">Total</span>
              <span className="font-display text-3xl font-black text-primary">
                {formatBRL(total)}
              </span>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
