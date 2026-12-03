import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Pencil, Trash2, Plus, Save, X, ImagePlus } from "lucide-react";
import {
  getAdminContent,
  saveNightPhoto,
  saveUpcomingEvent,
  deleteContent,
} from "@/lib/content.functions";
import { MAX_IMAGE_BYTES, validateImage } from "@/lib/content-schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type ContentForm = {
  id?: string;
  title: string;
  date: string;
  time: string;
  venue: string;
  address: string;
  city: string;
  description: string;
  image_path?: string;
  published: boolean;
};

const blank: ContentForm = {
  title: "",
  date: "",
  time: "",
  venue: "",
  address: "",
  city: "",
  description: "",
  published: false,
};

async function encodeImage(file: File) {
  return new Promise<{ contentType: "image/jpeg" | "image/png" | "image/webp"; base64: string }>(
    (resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Não foi possível ler a imagem."));
      reader.onload = () => {
        if (typeof reader.result !== "string") {
          reject(new Error("Não foi possível ler a imagem."));
          return;
        }
        resolve({
          contentType: file.type as "image/jpeg" | "image/png" | "image/webp",
          base64: reader.result.slice(reader.result.indexOf(",") + 1),
        });
      };
      reader.readAsDataURL(file);
    },
  );
}

export function ContentEditor({ kind }: { kind: "events" | "photos" }) {
  const load = useServerFn(getAdminContent);
  const saveEvent = useServerFn(saveUpcomingEvent);
  const savePhoto = useServerFn(saveNightPhoto);
  const remove = useServerFn(deleteContent);
  const queryClient = useQueryClient();
  const { data, error, isPending } = useQuery({
    queryKey: ["admin-content"],
    queryFn: () => load(),
  });
  const [form, setForm] = useState<ContentForm>(blank);
  const [editing, setEditing] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string>();
  const [busy, setBusy] = useState(false);

  function set(key: keyof ContentForm, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function refresh() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin-content"] }),
      queryClient.invalidateQueries({ queryKey: ["public-content"] }),
    ]);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const image = file ? await encodeImage(file) : undefined;
      const image_path = form.image_path || undefined;
      if (kind === "events") {
        await saveEvent({ data: { ...form, image_path, image } });
      } else {
        await savePhoto({
          data: {
            id: form.id,
            title: form.title,
            event_date: form.date,
            image_path,
            image,
            published: form.published,
          },
        });
      }
      await refresh();
      setEditing(false);
      setForm(blank);
      setFile(null);
      toast.success("Conteúdo salvo.");
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "Confira os campos.");
    } finally {
      setBusy(false);
    }
  }

  const rows = kind === "events" ? data?.events : data?.photos;
  useEffect(() => {
    if (!file) {
      setFilePreview(undefined);
      return;
    }
    const url = URL.createObjectURL(file);
    setFilePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">
          {kind === "events" ? "Próximos eventos" : "Estrela da Noite"}
        </h2>
        <Button
          onClick={() => {
            setForm(blank);
            setFile(null);
            setEditing(true);
          }}
        >
          <Plus />
          Adicionar {kind === "events" ? "evento" : "foto"}
        </Button>
      </div>

      {editing && (
        <form onSubmit={submit} className="space-y-5 border-y py-6">
          <div className="flex justify-end">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Fechar edição"
              onClick={() => {
                setEditing(false);
                setFile(null);
              }}
            >
              <X />
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="content-title">
                {kind === "events" ? "Nome do evento" : "Título da foto"}
              </Label>
              <Input
                id="content-title"
                required
                minLength={2}
                maxLength={120}
                value={form.title}
                onChange={(event) => set("title", event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="content-date">Data da festa</Label>
              <Input
                id="content-date"
                type="date"
                required
                value={form.date}
                onChange={(event) => set("date", event.target.value)}
              />
            </div>
            {kind === "events" && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="content-time">Horário</Label>
                  <Input
                    id="content-time"
                    required
                    maxLength={20}
                    value={form.time}
                    onChange={(event) => set("time", event.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="content-venue">Local</Label>
                  <Input
                    id="content-venue"
                    required
                    maxLength={120}
                    value={form.venue}
                    onChange={(event) => set("venue", event.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="content-address">Endereço</Label>
                  <Input
                    id="content-address"
                    required
                    maxLength={200}
                    value={form.address}
                    onChange={(event) => set("address", event.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="content-city">Cidade</Label>
                  <Input
                    id="content-city"
                    required
                    maxLength={80}
                    value={form.city}
                    onChange={(event) => set("city", event.target.value)}
                  />
                </div>
              </>
            )}
          </div>
          {kind === "events" && (
            <div className="space-y-2">
              <Label htmlFor="content-description">Descrição</Label>
              <Textarea
                id="content-description"
                value={form.description}
                maxLength={2000}
                onChange={(event) => set("description", event.target.value)}
              />
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="content-image" className="flex items-center gap-2">
              <ImagePlus className="h-4 w-4" />
              Imagem JPG, PNG ou WebP
            </Label>
            <Input
              id="content-image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              required={!form.image_path}
              onChange={(event) => {
                const next = event.target.files?.[0];
                if (!next) return;
                try {
                  validateImage(next);
                  setFile(next);
                } catch (caught) {
                  event.target.value = "";
                  toast.error(caught instanceof Error ? caught.message : "Imagem inválida");
                }
              }}
            />
            <p className="text-xs text-muted-foreground">
              Até {MAX_IMAGE_BYTES / 1024 / 1024} MB. Imagens são armazenadas no Neon.
            </p>
            {filePreview && (
              <img
                src={filePreview}
                alt="Prévia da imagem"
                className="max-h-56 rounded-lg object-contain"
              />
            )}
          </div>
          <Label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(event) =>
                setForm((current) => ({ ...current, published: event.target.checked }))
              }
            />
            Publicado no site
          </Label>
          <Button disabled={busy} type="submit">
            <Save />
            {busy ? "Salvando..." : "Salvar"}
          </Button>
        </form>
      )}

      {isPending && <p className="text-muted-foreground">Carregando...</p>}
      {error && (
        <p role="alert" className="text-destructive">
          Não foi possível carregar: {error.message}
        </p>
      )}
      {rows && rows.length === 0 && (
        <p className="text-muted-foreground">Nenhum item adicionado.</p>
      )}
      <div className="divide-y">
        {rows?.map((row) => {
          const date = "date" in row ? row.date : row.eventDate;
          return (
            <div key={row.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div>
                <p className="font-bold">{row.title}</p>
                <p className="text-sm text-muted-foreground">
                  {row.published ? "Publicado" : "Rascunho"} · {date}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={`Editar ${row.title}`}
                  onClick={() => {
                    setFile(null);
                    setForm({
                      id: row.id,
                      title: row.title,
                      date,
                      time: "time" in row ? row.time : "",
                      venue: "venue" in row ? row.venue : "",
                      address: "address" in row ? row.address : "",
                      city: "city" in row ? row.city : "",
                      description: "description" in row ? row.description : "",
                      image_path: row.imagePath,
                      published: row.published,
                    });
                    setEditing(true);
                  }}
                >
                  <Pencil />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={`Excluir ${row.title}`}
                  onClick={async () => {
                    if (!window.confirm(`Excluir ${row.title}?`)) return;
                    try {
                      await remove({ data: { kind, id: row.id } });
                      await refresh();
                      toast.success("Excluído.");
                    } catch (caught) {
                      toast.error(
                        caught instanceof Error ? caught.message : "Não foi possível excluir.",
                      );
                    }
                  }}
                >
                  <Trash2 />
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
