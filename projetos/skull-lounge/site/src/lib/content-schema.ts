import { z } from "zod";

export const mediaPathSchema = z
  .string()
  .regex(/^(events|photos|venue)\/[0-9a-f-]{36}\.(jpg|png|webp)$/i);
export const imageUploadSchema = z.object({
  contentType: z.enum(["image/jpeg", "image/png", "image/webp"]),
  base64: z.string().min(1).max(2_800_000),
});

const eventDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  }, "Data inválida");

export const eventContentSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(2).max(120),
  date: eventDateSchema,
  time: z.string().trim().min(1).max(20),
  venue: z.string().trim().min(2).max(120),
  address: z.string().trim().min(2).max(200),
  city: z.string().trim().min(2).max(80),
  description: z.string().trim().max(2000),
  image_path: mediaPathSchema.refine((path) => path.startsWith("events/")).optional(),
  image: imageUploadSchema.optional(),
  published: z.boolean(),
});

export const photoContentSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(2).max(120),
  event_date: eventDateSchema,
  image_path: mediaPathSchema.refine((path) => path.startsWith("photos/")).optional(),
  image: imageUploadSchema.optional(),
  published: z.boolean(),
});

export const venuePhotoSchema = z.object({
  id: z.string().uuid().optional(),
  caption: z.string().trim().max(120),
  image: imageUploadSchema.optional(),
  published: z.boolean(),
  sort_order: z.number().int().min(0).max(10_000).optional(),
});

export const contentTargetSchema = z.object({
  kind: z.enum(["events", "photos"]),
  id: z.string().uuid(),
});
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

export function validateImage(file: Pick<File, "type" | "size">) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
    throw new Error("Use uma imagem JPG, PNG ou WebP.");
  if (file.size > MAX_IMAGE_BYTES || file.size === 0)
    throw new Error("A imagem deve ter até 2 MB.");
}
