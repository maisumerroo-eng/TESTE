import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { ImagePlus, X } from "lucide-react";
import { CURRENT_EVENT } from "@/lib/event";
import { eventOptions, eventQueryKey, useEvent } from "@/lib/use-event";
import { getAdminEventSettings, saveEventSettings } from "@/lib/event.functions";
import { formatDateParts } from "@/lib/dates";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { prepareImage, type EncodedImage } from "./encode-image";

type Form = {
  title: string;
  subtitle: string;
  date: string;
  time: string;
  end_time: string;
  venue: string;
  address: string;
  city: string;
  location_map_url: string;
  description: string;
  highlights: string;
  policy: string;
  sales_open: boolean;
  whatsapp_group_url: string;
  infinitepay_handle: string;
};

export function EventEditor() {
  const ev = useEvent();
  const qc = useQueryClient();
  const save = useServerFn(saveEventSettings);
  const loadAdmin = useServerFn(getAdminEventSettings);
  const { data: adminSettings } = useQuery({
    queryKey: ["admin-event-settings"],
    queryFn: () => loadAdmin(),
  });
  const [saving, setSaving] = useState(false);
  const fromEvent = (): Form => ({
    title: ev.title,
    subtitle: ev.subtitle,
    date: ev.date,
    time: ev.time,
    end_time: ev.endTime,
    venue: ev.venue,
    address: ev.address,
    city: ev.city,
    location_map_url: ev.locationMapUrl,
    description: ev.description,
    highlights: ev.highlights.join("\n"),
    policy: ev.policy,
    sales_open: ev.salesOpen,
    whatsapp_group_url: ev.whatsappGroupUrl,
    infinitepay_handle: adminSettings?.infinitepay_handle ?? "",
  });
  const [form, setForm] = useState<Form>(fromEvent);
  const [loaded, setLoaded] = useState(false);
  const { isSuccess: eventReady } = useQuery(eventOptions);
  useEffect(() => {
    if (!loaded && eventReady && adminSettings) {
      setForm(fromEvent());
      setLoaded(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ev, adminSettings, loaded, eventReady]);

  const [cover, setCover] = useState<string>(ev.cover);
  const [coverUpload, setCoverUpload] = useState<EncodedImage>();
  const [clearCover, setClearCover] = useState(false);
  useEffect(() => {
    if (!coverUpload && !clearCover) setCover(ev.cover);
  }, [ev.cover, coverUpload, clearCover]);

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [k]: e.target.value });

  async function selectCover(file: File | undefined) {
    if (!file) return;
    try {
      const encoded = await prepareImage(file, 2400);
      setCover(`data:${encoded.contentType};base64,${encoded.base64}`);
      setCoverUpload(encoded);
      setClearCover(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível ler a imagem.");
    }
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setSaving(true);
          try {
            await save({ data: { ...form, cover: coverUpload, clear_cover: clearCover } });
            await Promise.all([
              qc.invalidateQueries({ queryKey: eventQueryKey }),
              qc.invalidateQueries({ queryKey: ["admin-event-settings"] }),
            ]);
            setCoverUpload(undefined);
            toast.success("Festa salva. O site já mostra os novos dados.");
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao salvar");
          } finally {
            setSaving(false);
          }
        }}
        className="min-w-0 space-y-8 rounded-lg border bg-card p-5 md:p-6"
      >
        <Section title="Vendas">
          <label className="flex items-center justify-between gap-4 rounded-md border p-4">
            <span>
              <span className="block font-bold">Vendas abertas no site</span>
              <span className="text-sm text-muted-foreground">
                Desligue para encerrar a venda online sem tirar a página do ar.
              </span>
            </span>
            <Switch
              checked={form.sales_open}
              onCheckedChange={(sales_open) => setForm({ ...form, sales_open })}
            />
          </label>
          <div className="space-y-2">
            <Label htmlFor="ip-handle">InfiniteTag da InfinitePay</Label>
            <Input
              id="ip-handle"
              placeholder="suatag (sem o $)"
              value={form.infinitepay_handle}
              onChange={set("infinitepay_handle")}
            />
            <p className="text-xs text-muted-foreground">
              É o seu nome de usuário no app InfinitePay. Ative também o "Checkout integrado" nas
              configurações da conta.{" "}
              {!form.infinitepay_handle && adminSettings?.env_handle_configured
                ? "Em branco: usando a tag configurada no servidor."
                : ""}
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="wa-group">Link do grupo do WhatsApp</Label>
            <Input
              id="wa-group"
              type="url"
              inputMode="url"
              placeholder="https://chat.whatsapp.com/..."
              value={form.whatsapp_group_url}
              onChange={set("whatsapp_group_url")}
            />
            <p className="text-xs text-muted-foreground">
              É para onde vai o ícone do WhatsApp no topo do site. No grupo: Convidar via link,
              Copiar link.
            </p>
          </div>
        </Section>

        <Section title="A festa">
          <div className="space-y-2">
            <Label>Imagem principal (capa)</Label>
            <div className="flex items-center gap-3">
              <label className="flex min-h-20 flex-1 cursor-pointer flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed p-4 text-sm text-muted-foreground transition hover:border-primary">
                <ImagePlus className="h-6 w-6 text-primary" />
                Escolher imagem (de preferência horizontal)
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={(e) => {
                    void selectCover(e.target.files?.[0]);
                    e.currentTarget.value = "";
                  }}
                />
              </label>
              {(coverUpload || ev.cover !== CURRENT_EVENT.cover) && (
                <button
                  type="button"
                  aria-label="Remover imagem"
                  onClick={() => {
                    setCover(CURRENT_EVENT.cover);
                    setCoverUpload(undefined);
                    setClearCover(true);
                  }}
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full border text-muted-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              id="ev-title"
              label="Nome da festa"
              value={form.title}
              onChange={set("title")}
              required
            />
            <Field
              id="ev-subtitle"
              label="Frase de apoio"
              value={form.subtitle}
              onChange={set("subtitle")}
              placeholder="Opcional. Ex.: Edição de verão"
            />
            <Field id="ev-date" label="Data" type="date" value={form.date} onChange={set("date")} />
            <div className="grid grid-cols-2 gap-3">
              <Field
                id="ev-time"
                label="Início"
                value={form.time}
                onChange={set("time")}
                placeholder="22h"
              />
              <Field
                id="ev-end"
                label="Término"
                value={form.end_time}
                onChange={set("end_time")}
                placeholder="5h"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="ev-desc">Descrição</Label>
            <Textarea
              id="ev-desc"
              rows={4}
              maxLength={3000}
              value={form.description}
              onChange={set("description")}
            />
            <p className="text-xs text-muted-foreground">
              Deixe uma linha em branco para separar parágrafos.
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="ev-hl">Atrações e destaques (um por linha)</Label>
            <Textarea
              id="ev-hl"
              rows={4}
              maxLength={1500}
              placeholder={"DJ convidado\nBar com drinks\nÁrea aberta no terraço"}
              value={form.highlights}
              onChange={set("highlights")}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ev-policy">Regras de entrada</Label>
            <Textarea
              id="ev-policy"
              rows={3}
              maxLength={1500}
              value={form.policy}
              onChange={set("policy")}
            />
          </div>
        </Section>

        <Section title="Local">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              id="ev-venue"
              label="Nome do local"
              value={form.venue}
              onChange={set("venue")}
              placeholder="Onde vai ser a festa"
            />
            <Field id="ev-city" label="Cidade" value={form.city} onChange={set("city")} />
          </div>
          <Field id="ev-address" label="Endereço" value={form.address} onChange={set("address")} />
          <div className="space-y-2">
            <Label htmlFor="location-map-url">Link do Google Maps</Label>
            <Input
              id="location-map-url"
              type="url"
              inputMode="url"
              placeholder="https://maps.app.goo.gl/..."
              value={form.location_map_url}
              onChange={set("location_map_url")}
            />
            <p className="text-xs text-muted-foreground">
              Cole o link de compartilhar. Para o mapa ficar exato, use Compartilhar, Incorporar
              mapa.
            </p>
          </div>
        </Section>

        <button
          disabled={saving}
          className="h-12 w-full rounded-full bg-primary font-bold text-primary-foreground disabled:opacity-50"
        >
          {saving ? "Salvando..." : "Salvar festa"}
        </button>
      </form>

      <div className="min-w-0 space-y-2 lg:sticky lg:top-6 lg:h-fit">
        <p className="text-xs uppercase tracking-widest text-muted-foreground">Prévia</p>
        <div className="overflow-hidden rounded-lg border bg-card">
          <img src={cover} alt="" className="aspect-[16/9] w-full object-cover" />
          <div className="space-y-1 p-5">
            <p className="font-display text-2xl font-bold">{form.title}</p>
            <p className="text-sm text-primary">{form.subtitle}</p>
            <p className="pt-2 text-sm first-letter:uppercase text-muted-foreground">
              {formatDateParts(form.date).long}
              {form.time && ` · ${form.time}${form.end_time ? ` às ${form.end_time}` : ""}`}
            </p>
            <p className="text-sm text-muted-foreground">
              {[form.venue, form.address, form.city].filter(Boolean).join(" · ")}
            </p>
            {!form.sales_open && (
              <p className="pt-2 text-sm font-bold text-destructive">Vendas encerradas</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-4">
      <legend className="mb-4 font-display text-lg font-bold text-primary">{title}</legend>
      {children}
    </fieldset>
  );
}

function Field({
  id,
  label,
  ...props
}: { id: string; label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} {...props} />
    </div>
  );
}
