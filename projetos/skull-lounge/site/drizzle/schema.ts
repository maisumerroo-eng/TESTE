import { sql } from "drizzle-orm";
import {
  check,
  customType,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  boolean,
} from "drizzle-orm/pg-core";
import type { CartItem } from "../src/lib/tickets";

const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType: () => "bytea",
});

export const userRoles = pgTable(
  "user_roles",
  {
    userId: uuid("user_id").notNull(),
    role: text("role").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.role] }),
    check("user_roles_role_check", sql`${table.role} in ('admin', 'user')`),
    uniqueIndex("user_roles_single_admin")
      .on(table.role)
      .where(sql`${table.role} = 'admin'`),
  ],
);

export const eventSettings = pgTable("event_settings", {
  id: integer("id").primaryKey().default(1),
  title: text("title").notNull().default("Skull Night"),
  subtitle: text("subtitle").notNull().default(""),
  date: date("date"),
  time: text("time").notNull().default("23h"),
  endTime: text("end_time").notNull().default("5h"),
  venue: text("venue").notNull().default("Skull Lounge & Nightclub"),
  address: text("address").notNull().default("Endereço do evento"),
  city: text("city").notNull().default("Sua cidade"),
  locationMapUrl: text("location_map_url").notNull().default(""),
  description: text("description").notNull().default(""),
  highlights: text("highlights").notNull().default(""),
  policy: text("policy").notNull().default(""),
  salesOpen: boolean("sales_open").notNull().default(true),
  infinitepayHandle: text("infinitepay_handle").notNull().default(""),
  whatsappGroupUrl: text("whatsapp_group_url").notNull().default(""),
  coverImage: bytea("cover_image"),
  coverContentType: text("cover_content_type"),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" }).notNull().defaultNow(),
});

/** Categorias de ingresso ("produtos") editáveis no painel. */
export const ticketTypes = pgTable(
  "ticket_types",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    priceCents: integer("price_cents").notNull(),
    tone: text("tone").notNull().default("neutral"),
    active: boolean("active").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    check("ticket_types_price_check", sql`${table.priceCents} >= 0`),
    check("ticket_types_tone_check", sql`${table.tone} in ('male', 'female', 'neutral')`),
    index("ticket_types_sort_idx").on(table.sortOrder),
  ],
);

/** Fotos do local da festa, exibidas como galeria na página. */
export const venuePhotos = pgTable(
  "venue_photos",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    imagePath: text("image_path")
      .notNull()
      .references(() => contentImages.path),
    caption: text("caption").notNull().default(""),
    sortOrder: integer("sort_order").notNull().default(0),
    published: boolean("published").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("venue_photos_sort_idx").on(table.sortOrder)],
);

export const affiliates = pgTable(
  "affiliates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    cpf: text("cpf").notNull(),
    code: text("code").notNull(),
    /** Categoria de ingresso que o afiliado ganha de cortesia (escolhida no painel). */
    rewardTicketTypeId: uuid("reward_ticket_type_id").references(() => ticketTypes.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("affiliates_email_unique").on(table.email),
    // CPF é opcional e pode repetir (o mesmo responsável pode ter vários links).
    uniqueIndex("affiliates_code_unique").on(table.code),
  ],
);

export const contentImages = pgTable("content_images", {
  path: text("path").primaryKey(),
  image: bytea("image").notNull(),
  contentType: text("content_type").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).notNull().defaultNow(),
});

export const upcomingEvents = pgTable(
  "upcoming_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: text("title").notNull(),
    date: date("date").notNull(),
    time: text("time").notNull(),
    venue: text("venue").notNull(),
    address: text("address").notNull(),
    city: text("city").notNull(),
    description: text("description").notNull().default(""),
    imagePath: text("image_path")
      .notNull()
      .references(() => contentImages.path),
    published: boolean("published").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("upcoming_events_date_idx").on(table.date)],
);

export const nightPhotos = pgTable(
  "night_photos",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: text("title").notNull(),
    eventDate: date("event_date").notNull(),
    imagePath: text("image_path")
      .notNull()
      .references(() => contentImages.path),
    published: boolean("published").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("night_photos_event_date_idx").on(table.eventDate)],
);

/** Conta do comprador: login por e-mail e senha, perfil com foto e histórico de ingressos. */
export const customers = pgTable(
  "customers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull(),
    name: text("name").notNull(),
    phone: text("phone").notNull().default(""),
    cpf: text("cpf").notNull().default(""),
    /** 'male' | 'female'. Define quais ingressos a pessoa pode comprar. */
    gender: text("gender").notNull().default(""),
    passwordHash: text("password_hash").notNull(),
    avatar: bytea("avatar"),
    avatarContentType: text("avatar_content_type"),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("customers_email_unique").on(table.email),
    check("customers_gender_check", sql`${table.gender} in ('', 'male', 'female')`),
  ],
);

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    fullName: text("full_name").notNull(),
    email: text("email").notNull(),
    phone: text("phone"),
    cpf: text("cpf").notNull(),
    cpfEventKey: text("cpf_event_key"),
    customerId: uuid("customer_id").references(() => customers.id, { onDelete: "set null" }),
    affiliateId: uuid("affiliate_id").references(() => affiliates.id),
    affiliateTicketCount: integer("affiliate_ticket_count").notNull().default(0),
    affiliateRewardForId: uuid("affiliate_reward_for_id").references(() => affiliates.id),
    ticketType: text("ticket_type").notNull(),
    quantity: integer("quantity").notNull().default(1),
    items: jsonb("items").$type<CartItem[]>(),
    eventDate: date("event_date"),
    amountCents: integer("amount_cents").notNull(),
    paymentMethod: text("payment_method").notNull(),
    status: text("status").notNull().default("pending"),
    qrToken: uuid("qr_token").notNull().defaultRandom(),
    externalPaymentId: text("external_payment_id"),
    paymentIdempotencyKey: text("payment_idempotency_key"),
    pixCopyPaste: text("pix_copy_paste"),
    pixQrCodeBase64: text("pix_qr_code_base64"),
    checkoutUrl: text("checkout_url"),
    paymentSlug: text("payment_slug"),
    captureMethod: text("capture_method"),
    receiptUrl: text("receipt_url"),
    paidAmountCents: integer("paid_amount_cents"),
    notes: text("notes"),
    paidAt: timestamp("paid_at", { withTimezone: true, mode: "string" }),
    usedAt: timestamp("used_at", { withTimezone: true, mode: "string" }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("orders_qr_token_unique").on(table.qrToken),
    uniqueIndex("orders_cpf_event_key_unique").on(table.cpfEventKey),
    uniqueIndex("orders_external_payment_id_unique").on(table.externalPaymentId),
    uniqueIndex("orders_payment_idempotency_key_unique").on(table.paymentIdempotencyKey),
    index("orders_created_at_idx").on(table.createdAt),
    index("orders_status_idx").on(table.status),
    index("orders_customer_idx").on(table.customerId),
    index("orders_affiliate_event_status_idx").on(table.affiliateId, table.eventDate, table.status),
    index("orders_affiliate_reward_event_idx").on(table.affiliateRewardForId, table.eventDate),
    check("orders_quantity_check", sql`${table.quantity} between 1 and 50`),
    check("orders_amount_check", sql`${table.amountCents} >= 0`),
    check(
      "orders_payment_method_check",
      sql`${table.paymentMethod} in ('credito', 'debito', 'pix', 'infinitepay', 'manual')`,
    ),
    check("orders_status_check", sql`${table.status} in ('pending', 'paid', 'cancelled')`),
  ],
);
