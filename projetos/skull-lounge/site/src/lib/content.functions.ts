import { createServerFn } from "@tanstack/react-start";
import { asc, desc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { requireAdmin } from "./admin-auth";
import { getDatabase } from "./database.server";
import { contentImages, nightPhotos, upcomingEvents, venuePhotos } from "../../drizzle/schema";
import {
  contentTargetSchema,
  eventContentSchema,
  imageUploadSchema,
  mediaPathSchema,
  photoContentSchema,
  venuePhotoSchema,
} from "./content-schema";

type Upload = z.infer<typeof imageUploadSchema>;

function decodeImage(upload: Upload) {
  const image = Buffer.from(upload.base64, "base64");
  if (
    !image.length ||
    image.toString("base64") !== upload.base64 ||
    image.length > 2 * 1024 * 1024
  ) {
    throw new Error("A imagem deve ter até 2 MB.");
  }
  const valid =
    (upload.contentType === "image/png" &&
      image.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) ||
    (upload.contentType === "image/jpeg" &&
      image[0] === 255 &&
      image[1] === 216 &&
      image[2] === 255) ||
    (upload.contentType === "image/webp" &&
      image.toString("ascii", 0, 4) === "RIFF" &&
      image.toString("ascii", 8, 12) === "WEBP");
  if (!valid) throw new Error("O conteúdo da imagem não corresponde ao formato informado.");
  return image;
}

function createMediaPath(kind: "events" | "photos" | "venue", upload: Upload) {
  const extension =
    upload.contentType === "image/jpeg"
      ? "jpg"
      : upload.contentType === "image/png"
        ? "png"
        : "webp";
  return `${kind}/${crypto.randomUUID()}.${extension}`;
}

function mediaUrl(path: string) {
  return `/api/public/content/media?path=${encodeURIComponent(path)}`;
}

export const getPublicContent = createServerFn({ method: "GET" }).handler(async () => {
  const database = getDatabase();
  const [events, photos, venue] = await Promise.all([
    database
      .select({
        id: upcomingEvents.id,
        title: upcomingEvents.title,
        date: upcomingEvents.date,
        time: upcomingEvents.time,
        venue: upcomingEvents.venue,
        address: upcomingEvents.address,
        city: upcomingEvents.city,
        description: upcomingEvents.description,
        image_path: upcomingEvents.imagePath,
      })
      .from(upcomingEvents)
      .where(eq(upcomingEvents.published, true))
      .orderBy(asc(upcomingEvents.date))
      .limit(12),
    database
      .select({
        id: nightPhotos.id,
        title: nightPhotos.title,
        event_date: nightPhotos.eventDate,
        image_path: nightPhotos.imagePath,
      })
      .from(nightPhotos)
      .where(eq(nightPhotos.published, true))
      .orderBy(desc(nightPhotos.eventDate))
      .limit(24),
    database
      .select({
        id: venuePhotos.id,
        caption: venuePhotos.caption,
        image_path: venuePhotos.imagePath,
      })
      .from(venuePhotos)
      .where(eq(venuePhotos.published, true))
      .orderBy(asc(venuePhotos.sortOrder), asc(venuePhotos.createdAt))
      .limit(40),
  ]);
  return {
    events: events.map((event) => ({ ...event, image: mediaUrl(event.image_path) })),
    photos: photos.map((photo) => ({ ...photo, image: mediaUrl(photo.image_path) })),
    venue: venue.map((photo) => ({ ...photo, image: mediaUrl(photo.image_path) })),
  };
});

export const listAdminVenuePhotos = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async ({ context }) => {
    const rows = await getDatabase()
      .select({
        id: venuePhotos.id,
        caption: venuePhotos.caption,
        image_path: venuePhotos.imagePath,
        published: venuePhotos.published,
        sort_order: venuePhotos.sortOrder,
      })
      .from(venuePhotos)
      .orderBy(asc(venuePhotos.sortOrder), asc(venuePhotos.createdAt));
    return rows.map((row) => ({ ...row, image: mediaUrl(row.image_path) }));
  });

export const saveVenuePhoto = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((data) => venuePhotoSchema.parse(data))
  .handler(async ({ data, context }) => {
    const database = getDatabase();
    if (data.id) {
      await database
        .update(venuePhotos)
        .set({
          caption: data.caption,
          published: data.published,
          ...(data.sort_order !== undefined ? { sortOrder: data.sort_order } : {}),
        })
        .where(eq(venuePhotos.id, data.id));
      return { ok: true };
    }
    if (!data.image) throw new Error("Selecione uma foto.");
    const image = decodeImage(data.image);
    const imagePath = createMediaPath("venue", data.image);
    await database.transaction(async (tx) => {
      const [last] = await tx
        .select({ max: sql<number>`coalesce(max(${venuePhotos.sortOrder}), -1)::int` })
        .from(venuePhotos);
      await tx
        .insert(contentImages)
        .values({ path: imagePath, image, contentType: data.image!.contentType });
      await tx.insert(venuePhotos).values({
        imagePath,
        caption: data.caption,
        published: data.published,
        sortOrder: (last?.max ?? -1) + 1,
      });
    });
    return { ok: true };
  });

export const reorderVenuePhotos = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((data) => z.object({ ids: z.array(z.string().uuid()).max(200) }).parse(data))
  .handler(async ({ data, context }) => {
    await getDatabase().transaction(async (tx) => {
      for (const [index, id] of data.ids.entries()) {
        await tx.update(venuePhotos).set({ sortOrder: index }).where(eq(venuePhotos.id, id));
      }
    });
    return { ok: true };
  });

export const deleteVenuePhoto = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    await getDatabase().transaction(async (tx) => {
      const [row] = await tx
        .select({ imagePath: venuePhotos.imagePath })
        .from(venuePhotos)
        .where(eq(venuePhotos.id, data.id))
        .limit(1);
      if (!row) throw new Error("Foto não encontrada.");
      await tx.delete(venuePhotos).where(eq(venuePhotos.id, data.id));
      await tx.delete(contentImages).where(eq(contentImages.path, row.imagePath));
    });
    return { ok: true };
  });

export const getAdminContent = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async ({ context }) => {
    const database = getDatabase();
    const [events, photos] = await Promise.all([
      database.select().from(upcomingEvents).orderBy(asc(upcomingEvents.date)).limit(100),
      database.select().from(nightPhotos).orderBy(desc(nightPhotos.eventDate)).limit(100),
    ]);
    return { events, photos };
  });

export const saveUpcomingEvent = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((data) => eventContentSchema.parse(data))
  .handler(async ({ data, context }) => {
    const database = getDatabase();
    const id = data.id ?? crypto.randomUUID();
    const imagePath = data.image ? createMediaPath("events", data.image) : data.image_path;
    if (!imagePath || !mediaPathSchema.safeParse(imagePath).success)
      throw new Error("Selecione uma imagem para o evento.");
    const image = data.image ? decodeImage(data.image) : undefined;

    await database.transaction(async (tx) => {
      if (image && data.image) {
        await tx
          .insert(contentImages)
          .values({ path: imagePath, image, contentType: data.image.contentType });
      } else {
        const [existing] = await tx
          .select({ path: contentImages.path })
          .from(contentImages)
          .where(eq(contentImages.path, imagePath))
          .limit(1);
        if (!existing) throw new Error("A imagem selecionada não foi encontrada.");
      }

      const [previous] = await tx
        .select({ imagePath: upcomingEvents.imagePath })
        .from(upcomingEvents)
        .where(eq(upcomingEvents.id, id))
        .limit(1);
      const fields = {
        title: data.title,
        date: data.date,
        time: data.time,
        venue: data.venue,
        address: data.address,
        city: data.city,
        description: data.description,
        imagePath,
        published: data.published,
      };
      await tx
        .insert(upcomingEvents)
        .values({ id, ...fields })
        .onConflictDoUpdate({ target: upcomingEvents.id, set: fields });
      if (previous && previous.imagePath !== imagePath) {
        await tx.delete(contentImages).where(eq(contentImages.path, previous.imagePath));
      }
    });
    return { ok: true };
  });

export const saveNightPhoto = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((data) => photoContentSchema.parse(data))
  .handler(async ({ data, context }) => {
    const database = getDatabase();
    const id = data.id ?? crypto.randomUUID();
    const imagePath = data.image ? createMediaPath("photos", data.image) : data.image_path;
    if (!imagePath || !mediaPathSchema.safeParse(imagePath).success)
      throw new Error("Selecione uma imagem para a galeria.");
    const image = data.image ? decodeImage(data.image) : undefined;

    await database.transaction(async (tx) => {
      if (image && data.image) {
        await tx
          .insert(contentImages)
          .values({ path: imagePath, image, contentType: data.image.contentType });
      } else {
        const [existing] = await tx
          .select({ path: contentImages.path })
          .from(contentImages)
          .where(eq(contentImages.path, imagePath))
          .limit(1);
        if (!existing) throw new Error("A imagem selecionada não foi encontrada.");
      }

      const [previous] = await tx
        .select({ imagePath: nightPhotos.imagePath })
        .from(nightPhotos)
        .where(eq(nightPhotos.id, id))
        .limit(1);
      const fields = {
        title: data.title,
        eventDate: data.event_date,
        imagePath,
        published: data.published,
      };
      await tx
        .insert(nightPhotos)
        .values({ id, ...fields })
        .onConflictDoUpdate({ target: nightPhotos.id, set: fields });
      if (previous && previous.imagePath !== imagePath) {
        await tx.delete(contentImages).where(eq(contentImages.path, previous.imagePath));
      }
    });
    return { ok: true };
  });

export const deleteContent = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((data) => contentTargetSchema.parse(data))
  .handler(async ({ data, context }) => {
    const database = getDatabase();
    await database.transaction(async (tx) => {
      if (data.kind === "events") {
        const [row] = await tx
          .select({ imagePath: upcomingEvents.imagePath })
          .from(upcomingEvents)
          .where(eq(upcomingEvents.id, data.id))
          .limit(1);
        if (!row) throw new Error("Conteúdo não encontrado.");
        await tx.delete(upcomingEvents).where(eq(upcomingEvents.id, data.id));
        await tx.delete(contentImages).where(eq(contentImages.path, row.imagePath));
        return;
      }
      const [row] = await tx
        .select({ imagePath: nightPhotos.imagePath })
        .from(nightPhotos)
        .where(eq(nightPhotos.id, data.id))
        .limit(1);
      if (!row) throw new Error("Conteúdo não encontrado.");
      await tx.delete(nightPhotos).where(eq(nightPhotos.id, data.id));
      await tx.delete(contentImages).where(eq(contentImages.path, row.imagePath));
    });
    return { ok: true };
  });
