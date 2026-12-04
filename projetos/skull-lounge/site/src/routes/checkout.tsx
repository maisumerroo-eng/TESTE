import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import {
  ArrowLeft,
  CreditCard,
  Eye,
  EyeOff,
  Lock,
  Minus,
  Plus,
  QrCode,
  RotateCcw,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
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
import { BrandLoader, Skeleton } from "@/components/loading";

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
  const [accepted, setAccepted] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [cpfError, setCpfError] = useState(false);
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
      setCpfError(true);
      document.getElementById("cpf")?.focus();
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

  const date = formatDateParts(ev.date);
  const canPay = !loading && count > 0 && ev.salesOpen;
  const payLabel = !ev.salesOpen
    ? "Vendas encerradas"
    : total === 0
      ? "Garantir ingresso grátis"
      : `Pagar ${formatBRL(total)}`;
  const summaryLines = items.map((i) => {
    const c = categories.find((x) => x.id === i.type);
    return {
      id: i.type,
      label: `${i.qty}x ${c?.name ?? ""}`,
      value: (c?.price_cents ?? 0) * i.qty,
    };
  });

  return (
    <div className="min-h-screen">
      {loading && (
        <BrandLoader
          fullscreen
          classic
          title="Abrindo pagamento seguro"
          detail="Estamos criando seu pedido e levando você ao checkout da InfinitePay."
        />
      )}
      <SiteHeader cta={false} />
      <main className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)] gap-6 px-4 pb-36 pt-24 md:grid-cols-[minmax(0,1fr)_340px] md:gap-8 md:pb-20 md:pt-28">
        <div className="space-y-5 md:col-span-2">
          <Link
            to="/ingressos"
            className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Voltar para a festa
          </Link>
          <div className="space-y-3">
            <h1 className="section-title text-4xl leading-none md:text-5xl">Garanta sua entrada</h1>
            <p className="text-sm text-muted-foreground first-letter:uppercase">
              {[ev.title, date.long, ev.time].filter(Boolean).join(" · ")}
            </p>
            <Steps />
          </div>
        </div>

        {/* Celular: o resumo vem antes do formulário para a pessoa ver o que está comprando. */}
        <OrderSummary
          className="md:hidden"
          compact
          cover={ev.cover}
          title={ev.title}
          when={date.long}
          lines={summaryLines}
          total={total}
        />

        <form
          id="checkout-form"
          onSubmit={onSubmit}
          className="min-w-0 space-y-10 rounded-lg border bg-card p-5 md:p-8"
        >
          <fieldset className="space-y-4">
            <StepTitle n={1}>Escolha os ingressos</StepTitle>
            {isPending && (
              <div className="space-y-3" aria-label="Carregando ingressos">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </div>
            )}
            <div className="space-y-3">
              {categories.map((c) => {
                const q = qty[c.id] ?? 0;
                return (
                  <div
                    key={c.id}
                    className={cn(
                      "ticket-stub grid grid-cols-[minmax(0,1fr)_auto] rounded-md transition-[box-shadow,opacity] duration-200",
                      q
                        ? "shadow-[inset_0_0_0_2px_oklch(0.72_0.12_75)]"
                        : "opacity-80 hover:opacity-100",
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-3 py-4 pl-5 pr-3">
                      <span
                        aria-hidden="true"
                        className={cn("h-10 w-1 shrink-0", toneBar[c.tone])}
                      />
                      <div className="min-w-0">
                        <p className="truncate font-display text-lg font-bold leading-tight">
                          {c.name}
                        </p>
                        {c.description && (
                          <p className="truncate text-xs opacity-70">{c.description}</p>
                        )}
                        <p className="mt-0.5 text-sm font-bold tabular-nums opacity-80">
                          {c.price_cents === 0 ? "Grátis" : formatBRL(c.price_cents)}
                        </p>
                      </div>
                    </div>
                    <div className="relative flex items-center gap-1 px-3 sm:px-4">
                      <span
                        aria-hidden="true"
                        className="perforation absolute inset-y-3 left-0 opacity-40"
                      />
                      <button
                        type="button"
                        aria-label={`Remover ${c.name}`}
                        onClick={() => change(c.id, -1)}
                        disabled={!q}
                        className="press grid h-11 w-11 place-items-center rounded-full border border-current/30 disabled:opacity-25"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <Count value={q} />
                      <button
                        type="button"
                        aria-label={`Adicionar ${c.name}`}
                        onClick={() => change(c.id, 1)}
                        disabled={count >= MAX_PER_ORDER}
                        className="press grid h-11 w-11 place-items-center rounded-full bg-[oklch(0.18_0.01_70)] text-[var(--ivory)] disabled:opacity-25"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="text-xs text-muted-foreground">
              O grupo todo entra com um único QR Code, no nome de quem compra. Até {MAX_PER_ORDER}{" "}
              ingressos por pedido.
            </p>
          </fieldset>

          <fieldset className="space-y-5">
            <StepTitle n={2}>Seus dados</StepTitle>
            {me ? (
              <p className="flex items-center gap-2 rounded-md border bg-secondary/40 px-4 py-3 text-sm">
                <UserRound className="h-4 w-4 shrink-0 text-primary" />
                <span className="min-w-0">
                  Comprando como <b className="break-words">{me.name}</b>. O ingresso fica salvo em
                  Minha conta.
                </span>
              </p>
            ) : (
              !mePending && (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Já comprou com a gente?{" "}
                    <Link
                      to="/conta"
                      search={{ voltar }}
                      className="inline-flex min-h-11 items-center font-bold text-primary"
                    >
                      Entrar na minha conta
                    </Link>
                  </p>
                  <GenderPicker value={gender} onChange={setGender} />
                </div>
              )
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
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="email">E-mail</Label>
                <Input
                  key={`email-${me?.id ?? "anon"}`}
                  defaultValue={me?.email ?? ""}
                  id="email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  maxLength={255}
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
              <div className="space-y-2">
                <Label htmlFor="cpf">CPF (opcional)</Label>
                <Input
                  id="cpf"
                  inputMode="numeric"
                  placeholder="000.000.000-00"
                  value={cpf}
                  aria-invalid={cpfError || undefined}
                  aria-describedby={cpfError ? "cpf-erro" : undefined}
                  onChange={(e) => {
                    setCpf(maskCPF(e.target.value));
                    setCpfError(false);
                  }}
                  onBlur={() => setCpfError(Boolean(cpf) && !isValidCPF(cpf))}
                  className={cn(cpfError && "border-destructive")}
                />
                {cpfError && (
                  <p id="cpf-erro" className="text-xs text-destructive">
                    Esse CPF não confere. Revise os números ou deixe em branco.
                  </p>
                )}
              </div>
              {!me && (
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="password">Crie uma senha</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      name="password"
                      type={showPass ? "text" : "password"}
                      autoComplete="new-password"
                      minLength={8}
                      required
                      className="pr-12"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      aria-label={showPass ? "Esconder senha" : "Mostrar senha"}
                      aria-pressed={showPass}
                      className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted-foreground hover:text-foreground"
                    >
                      {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Mínimo de 8 caracteres. Sua conta é criada junto com o pedido e guarda o seu QR
                    Code.
                  </p>
                </div>
              )}
            </div>
          </fieldset>

          <fieldset className="space-y-5">
            <StepTitle n={3}>Pagamento</StepTitle>
            {total > 0 ? (
              <div className="flex gap-3 rounded-md border border-primary/40 bg-primary/5 p-4 text-sm">
                <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <p className="text-muted-foreground">
                  Você paga com <b className="text-foreground">Pix ou cartão</b> no ambiente seguro
                  da <b className="text-foreground">InfinitePay</b>. Confirmado o pagamento, você
                  volta para cá com o QR Code liberado. Sem taxa extra: o total é{" "}
                  <b className="text-foreground">{formatBRL(total)}</b>.
                </p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Ingresso grátis: o QR Code sai assim que você confirmar.
              </p>
            )}

            <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm text-muted-foreground">
              <input
                type="checkbox"
                name="aceite"
                required
                checked={accepted}
                onChange={(e) => setAccepted(e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 accent-[oklch(0.72_0.12_75)]"
              />
              <span>
                Li e aceito os{" "}
                <Link to="/termos" target="_blank" className="text-primary underline">
                  termos de compra
                </Link>{" "}
                e a{" "}
                <Link to="/privacidade" target="_blank" className="text-primary underline">
                  política de privacidade
                </Link>
                .
              </span>
            </label>

            <button
              disabled={!canPay}
              className="press hidden h-14 w-full items-center justify-center gap-2 rounded-full bg-primary font-bold text-primary-foreground shadow-[0_18px_40px_-18px_oklch(0.72_0.12_75/70%)] transition hover:brightness-110 disabled:opacity-40 md:inline-flex"
            >
              {total > 0 && ev.salesOpen && <Lock className="h-4 w-4" />}
              {loading ? "Abrindo pagamento..." : payLabel}
            </button>
          </fieldset>
        </form>

        <aside className="hidden h-fit min-w-0 space-y-4 md:sticky md:top-24 md:block">
          <OrderSummary
            cover={ev.cover}
            title={ev.title}
            when={[date.long, ev.venue, ev.time].filter(Boolean).join(" · ")}
            lines={summaryLines}
            total={total}
          />
          <TrustList className="rounded-lg border bg-card p-5" />
        </aside>

        <div className="md:hidden">
          <TrustList />
        </div>
      </main>

      {/* Celular: total e botão sempre à mão (enviam o mesmo formulário). */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-primary/30 bg-[#120E0C]/80 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl backdrop-saturate-150 md:hidden [@media(prefers-reduced-transparency:reduce)]:bg-[#120E0C]">
        <div className="mx-auto flex max-w-md items-center gap-3">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
              {count} {count === 1 ? "ingresso" : "ingressos"}
            </p>
            <Count
              value={total}
              format={formatBRL}
              className="font-display text-xl font-black text-primary"
            />
          </div>
          <button
            type="submit"
            form="checkout-form"
            disabled={!canPay}
            className="press ml-auto inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-5 font-bold text-primary-foreground disabled:opacity-40"
          >
            {total > 0 && ev.salesOpen && <Lock className="h-4 w-4" />}
            {loading
              ? "Abrindo..."
              : total === 0
                ? "Garantir grátis"
                : ev.salesOpen
                  ? "Pagar agora"
                  : "Encerrado"}
          </button>
        </div>
      </div>
    </div>
  );
}

const STEPS = ["Ingressos", "Seus dados", "Pagamento"] as const;

/** Mostra o caminho inteiro: duas etapas aqui, a última na InfinitePay. */
function Steps() {
  return (
    <ol
      aria-label="Etapas da compra"
      className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs"
    >
      {STEPS.map((s, i) => (
        <li key={s} className="flex items-center gap-2">
          <span
            className={cn(
              "grid h-6 w-6 place-items-center rounded-full border text-[11px] font-bold tabular-nums",
              i < 2
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-muted-foreground",
            )}
          >
            {i + 1}
          </span>
          <span className={i < 2 ? "font-bold text-foreground" : "text-muted-foreground"}>{s}</span>
          {i < STEPS.length - 1 && (
            <span aria-hidden="true" className="h-px w-4 bg-border sm:w-8" />
          )}
        </li>
      ))}
    </ol>
  );
}

function StepTitle({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <legend className="mb-4 flex items-center gap-3">
      <span className="font-display text-sm font-black tabular-nums text-primary">0{n}</span>
      <span className="font-display text-xl font-bold md:text-2xl">{children}</span>
    </legend>
  );
}

/** Número que troca deslizando (quantidade e total), sem mexer em quem prefere menos movimento. */
function Count({
  value,
  format = String,
  className,
}: {
  value: number;
  format?: (n: number) => string;
  className?: string;
}) {
  const reduce = false; // animação sempre: o Windows com efeitos desligados marca "movimento reduzido" e travava o site
  return (
    <span
      className={cn(
        "relative inline-grid min-w-6 overflow-hidden text-center tabular-nums",
        className,
      )}
      aria-live="polite"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={reduce ? { opacity: 0 } : { y: "-60%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduce ? { opacity: 0 } : { y: "60%", opacity: 0 }}
          transition={{ type: "spring", bounce: 0, duration: 0.3 }}
          className={cn(!className && "font-bold")}
        >
          {format(value)}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function OrderSummary({
  cover,
  title,
  when,
  lines,
  total,
  compact,
  className,
}: {
  cover: string;
  title: string;
  when: string;
  lines: { id: string; label: string; value: number }[];
  total: number;
  compact?: boolean;
  className?: string;
}) {
  if (compact) {
    return (
      <section
        aria-label="Resumo do pedido"
        className={cn("flex items-center gap-4 rounded-lg border bg-card p-3", className)}
      >
        <img src={cover} alt="" className="h-16 w-16 shrink-0 rounded-md object-cover" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-display font-bold">{title}</p>
          <p className="truncate text-xs text-muted-foreground first-letter:uppercase">{when}</p>
        </div>
        <Count
          value={total}
          format={formatBRL}
          className="font-display text-lg font-black text-primary"
        />
      </section>
    );
  }
  return (
    <section
      aria-label="Resumo do pedido"
      className={cn("min-w-0 overflow-hidden rounded-lg border bg-card", className)}
    >
      <img src={cover} alt="" className="aspect-[16/9] w-full object-cover" />
      <div className="p-6">
        <p className="font-display text-xl font-bold">{title}</p>
        <p className="text-sm text-muted-foreground first-letter:uppercase">{when}</p>
        <ul className="mt-5 space-y-1 text-sm">
          {lines.map((l) => (
            <li key={l.id} className="flex justify-between gap-2">
              <span>{l.label}</span>
              <span className="tabular-nums text-muted-foreground">{formatBRL(l.value)}</span>
            </li>
          ))}
        </ul>
        <div className="perforation-x my-4 text-border" />
        <div className="flex items-baseline justify-between">
          <span className="text-sm text-muted-foreground">Total, sem taxas</span>
          <Count
            value={total}
            format={formatBRL}
            className="font-display text-3xl font-black text-primary"
          />
        </div>
      </div>
    </section>
  );
}

/** Responde as dúvidas que travam a compra: é seguro, quando chega, e se eu desistir. */
function TrustList({ className }: { className?: string }) {
  const rows = [
    { icon: ShieldCheck, text: "Pagamento processado pela InfinitePay, com Pix ou cartão." },
    { icon: QrCode, text: "QR Code liberado na hora e salvo em Minha conta." },
    { icon: RotateCcw, text: "Desistiu? Até 7 dias após a compra, com devolução integral." },
  ];
  return (
    <ul className={cn("grid gap-3 text-sm text-muted-foreground", className)}>
      {rows.map(({ icon: Icon, text }) => (
        <li key={text} className="flex items-start gap-3">
          <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <span>{text}</span>
        </li>
      ))}
      <li>
        <Link
          to="/termos"
          className="inline-flex min-h-11 items-center text-xs text-primary underline"
        >
          Termos de compra e política de cancelamento
        </Link>
      </li>
    </ul>
  );
}
