import { Link, createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { LogOut, Plus, Ticket } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  changePassword,
  getMyOrders,
  loginCustomer,
  logoutCustomer,
  registerCustomer,
  updateProfile,
  type Customer,
  type Gender,
} from "@/lib/customer.functions";
import { meQueryKey, useMe } from "@/lib/use-me";
import { describeOrder, formatBRL, maskCPF, maskPhone } from "@/lib/tickets";
import { formatDateParts } from "@/lib/dates";
import { prepareImage } from "@/components/admin/encode-image";
import { GenderPicker } from "@/components/GenderPicker";
import { cn } from "@/lib/utils";
import { BrandLoader, FadeImage, Skeleton } from "@/components/loading";

export const Route = createFileRoute("/conta")({
  validateSearch: z.object({ voltar: z.string().max(400).optional().catch(undefined) }),
  head: () => ({
    meta: [
      { title: "Minha conta · Skull Lounge" },
      { name: "description", content: "Seus dados e seus ingressos da Skull Lounge." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Conta,
});

function Conta() {
  const { data: me, isPending } = useMe();
  return (
    <div className="min-h-screen">
      <div aria-hidden="true" className="grain" />
      <SiteHeader />
      <main id="main" tabIndex={-1} className="mx-auto max-w-3xl px-5 pb-24 pt-28 outline-none">
        {isPending ? (
          <div className="space-y-10" aria-label="Carregando conta">
            <div className="flex items-center gap-5">
              <Skeleton className="h-24 w-24 rounded-full" />
              <div className="flex-1 space-y-3">
                <Skeleton className="h-8 w-1/2" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </div>
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : me ? (
          <Profile me={me} />
        ) : (
          <AuthForms />
        )}
      </main>
    </div>
  );
}

function AuthForms() {
  const qc = useQueryClient();
  const { voltar } = Route.useSearch();
  const login = useServerFn(loginCustomer);
  const register = useServerFn(registerCustomer);
  const [mode, setMode] = useState<"entrar" | "criar">("entrar");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState<Gender | "">("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (mode === "criar" && !gender) {
      toast.error("Escolha se você é homem ou mulher.");
      return;
    }
    setLoading(true);
    try {
      const me =
        mode === "entrar"
          ? await login({
              data: { email: String(f.get("email")), password: String(f.get("password")) },
            })
          : await register({
              data: {
                name: String(f.get("name")),
                email: String(f.get("email")),
                password: String(f.get("password")),
                phone,
                gender: gender as Gender,
              },
            });
      qc.setQueryData(meQueryKey, me);
      toast.success(mode === "entrar" ? "Bem-vindo de volta." : "Conta criada.");
      if (voltar?.startsWith("/")) window.location.assign(voltar);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível continuar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-4xl font-black uppercase">Minha conta</h1>
      <p className="mt-2 text-muted-foreground">
        Entre para comprar mais rápido e ter todos os seus ingressos num lugar só.
      </p>
      <div role="tablist" className="mt-8 grid grid-cols-2 rounded-full border p-1">
        {(["entrar", "criar"] as const).map((m) => (
          <button
            key={m}
            role="tab"
            aria-selected={mode === m}
            onClick={() => setMode(m)}
            className={cn(
              "h-10 rounded-full text-sm font-bold transition",
              mode === m ? "bg-primary text-primary-foreground" : "text-muted-foreground",
            )}
          >
            {m === "entrar" ? "Entrar" : "Criar conta"}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className="mt-6 space-y-4 rounded-lg border bg-card p-6">
        {mode === "criar" && (
          <div className="space-y-2">
            <Label htmlFor="name">Nome completo</Label>
            <Input
              id="name"
              name="name"
              autoComplete="name"
              required
              minLength={3}
              maxLength={100}
            />
          </div>
        )}
        <div className="space-y-2">
          <Label htmlFor="email">E-mail</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </div>
        {mode === "criar" && <GenderPicker value={gender} onChange={setGender} />}
        {mode === "criar" && (
          <div className="space-y-2">
            <Label htmlFor="phone">WhatsApp</Label>
            <Input
              id="phone"
              inputMode="tel"
              autoComplete="tel"
              placeholder="(64) 99999-9999"
              value={phone}
              onChange={(e) => setPhone(maskPhone(e.target.value))}
            />
          </div>
        )}
        <div className="space-y-2">
          <Label htmlFor="password">Senha</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete={mode === "entrar" ? "current-password" : "new-password"}
            required
            minLength={mode === "criar" ? 8 : 1}
          />
          {mode === "criar" && (
            <p className="text-xs text-muted-foreground">Mínimo de 8 caracteres.</p>
          )}
        </div>
        <button
          disabled={loading}
          className="inline-flex h-12 w-full items-center justify-center rounded-full bg-primary font-bold text-primary-foreground disabled:opacity-50"
        >
          {loading ? "Aguarde..." : mode === "entrar" ? "Entrar" : "Criar minha conta"}
        </button>
        {mode === "entrar" && (
          <p className="text-center text-xs text-muted-foreground">
            Esqueceu a senha? Chame a Skull no WhatsApp que a gente ajuda.
          </p>
        )}
      </form>
    </div>
  );
}

/** Foto do perfil. Sem foto, uma bola com "+" no centro convida a adicionar. */
function AvatarPicker({
  src,
  name,
  onPick,
}: {
  src: string | null | undefined;
  name: string;
  onPick: (file: File | undefined) => void;
}) {
  return (
    <label
      className="group relative block h-24 w-24 shrink-0 cursor-pointer"
      title={src ? "Trocar foto" : "Adicionar foto"}
    >
      {src ? (
        <img src={src} alt={name} className="h-24 w-24 rounded-full object-cover" />
      ) : (
        <span className="grid h-24 w-24 place-items-center rounded-full border-2 border-dashed border-primary/60 bg-secondary text-primary transition group-hover:border-primary">
          <Plus className="h-10 w-10" strokeWidth={2.2} />
        </span>
      )}
      {src && (
        <span className="absolute bottom-0 right-0 grid h-8 w-8 place-items-center rounded-full bg-primary text-primary-foreground shadow">
          <Plus className="h-4 w-4" strokeWidth={2.6} />
        </span>
      )}
      <span className="sr-only">{src ? "Trocar foto do perfil" : "Adicionar foto do perfil"}</span>
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(e) => {
          onPick(e.target.files?.[0]);
          e.currentTarget.value = "";
        }}
      />
    </label>
  );
}

function Profile({ me }: { me: Customer }) {
  const qc = useQueryClient();
  const save = useServerFn(updateProfile);
  const logout = useServerFn(logoutCustomer);
  const [form, setForm] = useState({ name: me.name, phone: me.phone, cpf: maskCPF(me.cpf) });
  const [preview, setPreview] = useState<string>();
  const [gender, setGender] = useState<Gender | "">(me.gender);
  const [saving, setSaving] = useState(false);
  useEffect(() => setForm({ name: me.name, phone: me.phone, cpf: maskCPF(me.cpf) }), [me]);

  async function pick(file: File | undefined) {
    if (!file) return;
    try {
      const encoded = await prepareImage(file, 600);
      setPreview(`data:${encoded.contentType};base64,${encoded.base64}`);
      const updated = await save({
        data: { name: me.name, phone: me.phone, cpf: maskCPF(me.cpf), avatar: encoded },
      });
      qc.setQueryData(meQueryKey, updated);
      toast.success("Foto salva.");
    } catch (error) {
      setPreview(undefined);
      toast.error(error instanceof Error ? error.message : "Foto inválida.");
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await save({
        data: { ...form, ...(gender && !me.gender ? { gender } : {}) },
      });
      qc.setQueryData(meQueryKey, updated);
      toast.success("Perfil salvo.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível salvar.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-12">
      <section className="flex flex-wrap items-center gap-5">
        <AvatarPicker src={preview ?? me.avatar_url} name={me.name} onPick={(f) => void pick(f)} />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-primary">Minha conta</p>
          <h1 className="truncate text-4xl font-black uppercase">{me.name.split(" ")[0]}</h1>
          <p className="truncate text-sm text-muted-foreground">{me.email}</p>
          {me.gender && (
            <p className="mt-1 text-xs font-bold uppercase tracking-widest text-muted-foreground">
              {me.gender === "male" ? "Homem" : "Mulher"}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={async () => {
            await logout();
            qc.setQueryData(meQueryKey, null);
            qc.removeQueries({ queryKey: ["my-orders"] });
          }}
          className="inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm"
        >
          <LogOut className="h-4 w-4" /> Sair
        </button>
      </section>

      <MyTickets />

      <form onSubmit={submit} className="space-y-5 rounded-lg border bg-card p-6">
        <h2 className="text-2xl font-bold">Perfil</h2>
        {!me.gender && <GenderPicker value={gender} onChange={setGender} />}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="p-name">Nome completo</Label>
            <Input
              id="p-name"
              required
              minLength={3}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="p-phone">WhatsApp</Label>
            <Input
              id="p-phone"
              inputMode="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: maskPhone(e.target.value) })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="p-cpf">CPF</Label>
            <Input
              id="p-cpf"
              inputMode="numeric"
              placeholder="000.000.000-00"
              value={form.cpf}
              onChange={(e) => setForm({ ...form, cpf: maskCPF(e.target.value) })}
            />
            <p className="text-xs text-muted-foreground">Preenche o checkout sozinho.</p>
          </div>
        </div>
        <button
          disabled={saving}
          className="h-12 rounded-full bg-primary px-8 font-bold text-primary-foreground disabled:opacity-50"
        >
          {saving ? "Salvando..." : "Salvar perfil"}
        </button>
      </form>

      <PasswordForm />
    </div>
  );
}

function MyTickets() {
  const load = useServerFn(getMyOrders);
  const { data = [], isPending } = useQuery({ queryKey: ["my-orders"], queryFn: () => load() });
  return (
    <section>
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 className="text-2xl font-bold">Meus ingressos</h2>
        <Link to="/ingressos" hash="comprar" className="text-sm font-bold text-primary">
          Comprar mais
        </Link>
      </div>
      {isPending && (
        <div className="space-y-3" aria-label="Carregando ingressos">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      )}
      {!isPending && data.length === 0 && (
        <p className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
          Os ingressos que você comprar logado aparecem aqui, com o QR Code.
        </p>
      )}
      <ul className="space-y-3">
        {data.map((o) => (
          <li key={o.id}>
            <Link
              to="/pedido/$id"
              params={{ id: o.id }}
              className="flex items-center gap-4 rounded-lg border bg-card p-4 transition hover:border-primary"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                <Ticket className="h-5 w-5 -rotate-12" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{o.event_title ?? "Skull Lounge"}</p>
                <p className="truncate text-sm text-muted-foreground">
                  {describeOrder(o)} · {formatBRL(o.amount_cents)}
                </p>
                <p className="text-xs first-letter:uppercase text-muted-foreground">
                  {formatDateParts(o.event_date ?? "").long}
                </p>
              </div>
              <span
                className={cn(
                  "shrink-0 rounded-full px-3 py-1 text-xs font-bold",
                  o.used_at
                    ? "bg-secondary text-muted-foreground"
                    : o.status === "paid"
                      ? "bg-success/15 text-success"
                      : "bg-primary/15 text-primary",
                )}
              >
                {o.used_at ? "Usado" : o.status === "paid" ? "Ver QR Code" : "Aguardando pagamento"}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function PasswordForm() {
  const change = useServerFn(changePassword);
  const [busy, setBusy] = useState(false);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const formEl = e.currentTarget;
        const f = new FormData(formEl);
        setBusy(true);
        try {
          await change({
            data: { current: String(f.get("current")), next: String(f.get("next")) },
          });
          formEl.reset();
          toast.success("Senha trocada.");
        } catch (error) {
          toast.error(error instanceof Error ? error.message : "Não foi possível trocar a senha.");
        } finally {
          setBusy(false);
        }
      }}
      className="space-y-4 rounded-lg border bg-card p-6"
    >
      <h2 className="text-2xl font-bold">Trocar senha</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="pw-current">Senha atual</Label>
          <Input
            id="pw-current"
            name="current"
            type="password"
            autoComplete="current-password"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="pw-next">Senha nova</Label>
          <Input
            id="pw-next"
            name="next"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
          />
        </div>
      </div>
      <button
        disabled={busy}
        className="h-11 rounded-full border px-6 text-sm font-bold disabled:opacity-50"
      >
        {busy ? "Salvando..." : "Trocar senha"}
      </button>
    </form>
  );
}
