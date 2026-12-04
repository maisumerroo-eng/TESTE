import { createServerFn } from "@tanstack/react-start";
import { sql } from "drizzle-orm";
import { z } from "zod";
import { requireAdmin } from "./admin-auth";
import { isGoogleMapsUrl } from "./google-maps";
import { getDatabase } from "./database.server";
import { eventSettings } from "../../drizzle/schema";

export type EventSettings = {
  title: string;
  subtitle: string;
  date: string | null;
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
  has_cover: boolean;
  updated_at: string;
};

export const getEventSettings = createServerFn({ method: "GET" }).handler(
  async (): Promise<EventSettings | null> => {
    const [event] = await getDatabase()
      .select({
        title: eventSettings.title,
        subtitle: eventSettings.subtitle,
        date: eventSettings.date,
        time: eventSettings.time,
        end_time: eventSettings.endTime,
        venue: eventSettings.venue,
        address: eventSettings.address,
        city: eventSettings.city,
        location_map_url: eventSettings.locationMapUrl,
        description: eventSettings.description,
        highlights: eventSettings.highlights,
        policy: eventSettings.policy,
        sales_open: eventSettings.salesOpen,
        whatsapp_group_url: eventSettings.whatsappGroupUrl,
        has_cover: sql<boolean>`${eventSettings.coverImage} is not null`,
        updated_at: eventSettings.updatedAt,
      })
      .from(eventSettings)
      .where(sql`${eventSettings.id} = 1`)
      .limit(1);
    return event ?? null;
  },
);

/** Configurações sensíveis ao checkout, só para o painel. */
export const getAdminEventSettings = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async ({ context }) => {
    const [row] = await getDatabase()
      .select({ infinitepay_handle: eventSettings.infinitepayHandle })
      .from(eventSettings)
      .where(sql`${eventSettings.id} = 1`)
      .limit(1);
    return {
      infinitepay_handle: row?.infinitepay_handle ?? "",
      env_handle_configured: Boolean(process.env["INFINITEPAY_HANDLE"]),
    };
  });

const imageSchema = z.object({
  contentType: z.enum(["image/jpeg", "image/png", "image/webp"]),
  base64: z.string().min(1).max(2_800_000),
});

const schema = z.object({
  title: z.string().trim().min(2).max(120),
  subtitle: z.string().trim().max(160),
  date: z.string().refine((value) => {
    if (!value) return true;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  }, "Data inválida"),
  time: z.string().trim().max(20),
  end_time: z.string().trim().max(20),
  venue: z.string().trim().max(120),
  address: z.string().trim().max(200),
  city: z.string().trim().max(80),
  location_map_url: z
    .string()
    .trim()
    .max(2048)
    .refine(
      (value) => !value || isGoogleMapsUrl(value),
      "Informe um link HTTPS válido do Google Maps.",
    ),
  description: z.string().trim().max(3000),
  highlights: z.string().trim().max(1500),
  policy: z.string().trim().max(1500),
  sales_open: z.boolean(),
  whatsapp_group_url: z
    .string()
    .trim()
    .max(300)
    .refine(
      (value) =>
        !value ||
        /^https:\/\/(chat\.whatsapp\.com|wa\.me|api\.whatsapp\.com|whatsapp\.com)\//i.test(value),
      "Cole o link de convite do grupo (https://chat.whatsapp.com/...).",
    ),
  infinitepay_handle: z
    .string()
    .trim()
    .max(64)
    .regex(/^\$?[a-z0-9._-]*$/i, "A InfiniteTag só tem letras, números, ponto, hífen ou _."),
  cover: imageSchema.optional(),
  clear_cover: z.boolean().optional(),
});

function decodeCover(cover: z.infer<typeof imageSchema>) {
  const bytes = Buffer.from(cover.base64, "base64");
  if (
    !bytes.length ||
    bytes.toString("base64") !== cover.base64 ||
    bytes.length > 2 * 1024 * 1024
  ) {
    throw new Error("A imagem deve ter no máximo 2 MB.");
  }
  const valid =
    (cover.contentType === "image/png" &&
      bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) ||
    (cover.contentType === "image/jpeg" &&
      bytes[0] === 255 &&
      bytes[1] === 216 &&
      bytes[2] === 255) ||
    (cover.contentType === "image/webp" &&
      bytes.toString("ascii", 0, 4) === "RIFF" &&
      bytes.toString("ascii", 8, 12) === "WEBP");
  if (!valid) throw new Error("O conteúdo da imagem não corresponde ao formato informado.");
  return bytes;
}

export const saveEventSettings = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((data) => schema.parse(data))
  .handler(async ({ data, context }) => {
    const coverImage = data.cover ? decodeCover(data.cover) : undefined;
    const values = {
      title: data.title,
      subtitle: data.subtitle,
      date: data.date || null,
      time: data.time,
      endTime: data.end_time,
      venue: data.venue,
      address: data.address,
      city: data.city,
      locationMapUrl: data.location_map_url,
      description: data.description,
      highlights: data.highlights,
      policy: data.policy,
      salesOpen: data.sales_open,
      whatsappGroupUrl: data.whatsapp_group_url,
      infinitepayHandle: data.infinitepay_handle.replace(/^\$/, "").toLowerCase(),
      updatedAt: new Date().toISOString(),
      ...(coverImage ? { coverImage, coverContentType: data.cover?.contentType } : {}),
      ...(data.clear_cover ? { coverImage: null, coverContentType: null } : {}),
    };

    await getDatabase()
      .insert(eventSettings)
      .values({ id: 1, ...values })
      .onConflictDoUpdate({ target: eventSettings.id, set: values });
    return { ok: true };
  });
