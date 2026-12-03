import { createFileRoute } from "@tanstack/react-router";
import { eq } from "drizzle-orm";
import { getDatabase } from "@/lib/database.server";
import { currentCustomerId } from "@/lib/customer-session.server";
import { customers } from "../../../../../drizzle/schema";

// Foto do perfil da conta logada. Só o próprio dono enxerga.
export const Route = createFileRoute("/api/public/conta/avatar")({
  server: {
    handlers: {
      GET: async () => {
        const id = currentCustomerId();
        if (!id) return new Response("Não encontrado", { status: 404 });
        const [row] = await getDatabase()
          .select({ avatar: customers.avatar, type: customers.avatarContentType })
          .from(customers)
          .where(eq(customers.id, id))
          .limit(1);
        if (!row?.avatar || !row.type) return new Response("Não encontrado", { status: 404 });
        return new Response(new Uint8Array(row.avatar), {
          headers: {
            "content-type": row.type,
            "cache-control": "private, max-age=86400",
            "x-content-type-options": "nosniff",
          },
        });
      },
    },
  },
});
