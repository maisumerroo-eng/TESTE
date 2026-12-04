import { createFileRoute } from "@tanstack/react-router";
import { and, eq } from "drizzle-orm";
import { getDatabase } from "@/lib/database.server";
import {
  contentImages,
  nightPhotos,
  upcomingEvents,
  venuePhotos,
} from "../../../../../drizzle/schema";
import { mediaPathSchema } from "@/lib/content-schema";

export const Route = createFileRoute("/api/public/content/media")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const path = new URL(request.url).searchParams.get("path");
        const parsed = mediaPathSchema.safeParse(path);
        if (!parsed.success) return new Response("Imagem não encontrada", { status: 404 });

        const database = getDatabase();
        // Fotos do espaço ocultas continuam acessíveis pelo caminho (UUID) para a prévia do painel.
        const visible = parsed.data.startsWith("venue/")
          ? await database
              .select({ id: venuePhotos.id })
              .from(venuePhotos)
              .where(eq(venuePhotos.imagePath, parsed.data))
              .limit(1)
          : parsed.data.startsWith("events/")
            ? await database
                .select({ id: upcomingEvents.id })
                .from(upcomingEvents)
                .where(
                  and(
                    eq(upcomingEvents.imagePath, parsed.data),
                    eq(upcomingEvents.published, true),
                  ),
                )
                .limit(1)
            : await database
                .select({ id: nightPhotos.id })
                .from(nightPhotos)
                .where(and(eq(nightPhotos.imagePath, parsed.data), eq(nightPhotos.published, true)))
                .limit(1);
        if (!visible.length) return new Response("Imagem não encontrada", { status: 404 });

        const [media] = await database
          .select({ image: contentImages.image, contentType: contentImages.contentType })
          .from(contentImages)
          .where(eq(contentImages.path, parsed.data))
          .limit(1);
        if (!media) return new Response("Imagem não encontrada", { status: 404 });

        return new Response(new Uint8Array(media.image), {
          headers: {
            "content-type": media.contentType,
            "cache-control": "public, max-age=31536000, immutable",
            "x-content-type-options": "nosniff",
          },
        });
      },
    },
  },
});
