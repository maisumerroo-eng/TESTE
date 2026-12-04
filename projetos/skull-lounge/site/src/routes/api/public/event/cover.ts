import { createFileRoute } from "@tanstack/react-router";
import { eq } from "drizzle-orm";
import { getDatabase } from "@/lib/database.server";
import { eventSettings } from "../../../../../drizzle/schema";

export const Route = createFileRoute("/api/public/event/cover")({
  server: {
    handlers: {
      GET: async () => {
        const [event] = await getDatabase()
          .select({ image: eventSettings.coverImage, contentType: eventSettings.coverContentType })
          .from(eventSettings)
          .where(eq(eventSettings.id, 1))
          .limit(1);
        if (!event?.image || !event.contentType)
          return new Response("Imagem não encontrada", { status: 404 });

        return new Response(new Uint8Array(event.image), {
          headers: {
            "content-type": event.contentType,
            "cache-control": "public, max-age=300, stale-while-revalidate=3600",
            "x-content-type-options": "nosniff",
          },
        });
      },
    },
  },
});
