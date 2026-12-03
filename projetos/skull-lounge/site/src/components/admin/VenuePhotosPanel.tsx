import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Eye, EyeOff, ImagePlus, Trash2 } from "lucide-react";
import {
  deleteVenuePhoto,
  listAdminVenuePhotos,
  reorderVenuePhotos,
  saveVenuePhoto,
} from "@/lib/content.functions";
import { Input } from "@/components/ui/input";
import { prepareImage } from "./encode-image";
import { cn } from "@/lib/utils";

const key = ["admin-venue-photos"];

export function VenuePhotosPanel() {
  const qc = useQueryClient();
  const load = useServerFn(listAdminVenuePhotos);
  const save = useServerFn(saveVenuePhoto);
  const reorder = useServerFn(reorderVenuePhotos);
  const remove = useServerFn(deleteVenuePhoto);
  const {
    data: photos = [],
    isPending,
    error,
  } = useQuery({ queryKey: key, queryFn: () => load() });
  const [uploading, setUploading] = useState<{ done: number; total: number } | null>(null);
  const [captions, setCaptions] = useState<Record<string, string>>({});

  async function refresh() {
    await Promise.all([
      qc.invalidateQueries({ queryKey: key }),
      qc.invalidateQueries({ queryKey: ["public-content"] }),
    ]);
  }

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    const list = Array.from(files);
    setUploading({ done: 0, total: list.length });
    let failed = 0;
    for (const [index, file] of list.entries()) {
      try {
        await save({ data: { caption: "", image: await prepareImage(file), published: true } });
      } catch (caught) {
        failed += 1;
        toast.error(`${file.name}: ${caught instanceof Error ? caught.message : "falhou"}`);
      }
      setUploading({ done: index + 1, total: list.length });
    }
    setUploading(null);
    await refresh();
    if (failed < list.length) toast.success(`${list.length - failed} foto(s) adicionada(s).`);
  }

  async function move(index: number, direction: -1 | 1) {
    const ids = photos.map((p) => p.id);
    const target = index + direction;
    if (target < 0 || target >= ids.length) return;
    [ids[index], ids[target]] = [ids[target]!, ids[index]!];
    try {
      await reorder({ data: { ids } });
      await refresh();
    } catch {
      toast.error("Não foi possível reordenar.");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Fotos do espaço</h2>
        <p className="mt-1 max-w-xl text-sm text-muted-foreground">
          Aparecem na página da festa como um tour pelo local. A primeira foto é a maior. Pode
          escolher várias de uma vez, direto do celular: o painel reduz o tamanho antes de enviar.
        </p>
      </div>

      <label
        className={cn(
          "flex min-h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-6 text-center text-sm text-muted-foreground transition hover:border-primary",
          uploading && "pointer-events-none opacity-60",
        )}
      >
        <ImagePlus className="h-7 w-7 text-primary" />
        {uploading
          ? `Enviando ${uploading.done} de ${uploading.total}...`
          : "Escolher fotos do local"}
        <input
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(e) => {
            void upload(e.target.files);
            e.currentTarget.value = "";
          }}
        />
      </label>

      {isPending && <p className="text-muted-foreground">Carregando...</p>}
      {error && (
        <p role="alert" className="text-destructive">
          Não foi possível carregar: {error.message}
        </p>
      )}

      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((photo, index) => (
          <li
            key={photo.id}
            className={cn(
              "overflow-hidden rounded-lg border bg-card",
              !photo.published && "opacity-60",
            )}
          >
            <div className="relative">
              <img
                src={photo.image}
                alt={photo.caption || `Foto ${index + 1}`}
                className="aspect-[4/3] w-full object-cover"
              />
              <span className="absolute left-2 top-2 rounded bg-background/85 px-2 py-0.5 text-xs font-bold">
                {index + 1}
              </span>
            </div>
            <div className="space-y-3 p-3">
              <Input
                aria-label="Legenda"
                placeholder="Legenda (opcional): pista, bar, vista..."
                maxLength={120}
                value={captions[photo.id] ?? photo.caption}
                onChange={(e) => setCaptions((c) => ({ ...c, [photo.id]: e.target.value }))}
                onBlur={async () => {
                  const caption = captions[photo.id];
                  if (caption === undefined || caption === photo.caption) return;
                  try {
                    await save({ data: { id: photo.id, caption, published: photo.published } });
                    await refresh();
                    toast.success("Legenda salva.");
                  } catch {
                    toast.error("Não foi possível salvar a legenda.");
                  }
                }}
              />
              <div className="flex items-center gap-2">
                <Small
                  label="Mover para trás"
                  disabled={index === 0}
                  onClick={() => move(index, -1)}
                >
                  <ArrowLeft className="h-4 w-4" />
                </Small>
                <Small
                  label="Mover para frente"
                  disabled={index === photos.length - 1}
                  onClick={() => move(index, 1)}
                >
                  <ArrowRight className="h-4 w-4" />
                </Small>
                <Small
                  label={photo.published ? "Ocultar do site" : "Mostrar no site"}
                  onClick={async () => {
                    await save({
                      data: { id: photo.id, caption: photo.caption, published: !photo.published },
                    });
                    await refresh();
                  }}
                >
                  {photo.published ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </Small>
                <span className="flex-1" />
                <Small
                  label="Excluir foto"
                  onClick={async () => {
                    if (!window.confirm("Excluir esta foto?")) return;
                    try {
                      await remove({ data: { id: photo.id } });
                      await refresh();
                    } catch {
                      toast.error("Não foi possível excluir.");
                    }
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Small>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Small({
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
