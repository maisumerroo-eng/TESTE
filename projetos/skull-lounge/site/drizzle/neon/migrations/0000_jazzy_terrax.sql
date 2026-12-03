CREATE TABLE "event_settings" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"title" text DEFAULT 'Skull Night' NOT NULL,
	"date" date DEFAULT '2026-12-12' NOT NULL,
	"time" text DEFAULT '23h' NOT NULL,
	"end_time" text DEFAULT '5h' NOT NULL,
	"venue" text DEFAULT 'Skull Lounge & Nightclub' NOT NULL,
	"address" text DEFAULT 'Endereço do evento' NOT NULL,
	"city" text DEFAULT 'Sua cidade' NOT NULL,
	"cover_image" "bytea",
	"cover_content_type" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"full_name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text,
	"cpf" text NOT NULL,
	"ticket_type" text NOT NULL,
	"quantity" integer DEFAULT 1 NOT NULL,
	"items" jsonb,
	"event_date" date,
	"amount_cents" integer NOT NULL,
	"payment_method" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"qr_token" uuid DEFAULT gen_random_uuid() NOT NULL,
	"external_payment_id" text,
	"paid_at" timestamp with time zone,
	"used_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "orders_ticket_type_check" CHECK ("orders"."ticket_type" in ('entrada_masculino', 'entrada_feminino', 'lounge')),
	CONSTRAINT "orders_quantity_check" CHECK ("orders"."quantity" between 1 and 10),
	CONSTRAINT "orders_amount_check" CHECK ("orders"."amount_cents" >= 0),
	CONSTRAINT "orders_payment_method_check" CHECK ("orders"."payment_method" in ('credito', 'debito', 'pix')),
	CONSTRAINT "orders_status_check" CHECK ("orders"."status" in ('pending', 'paid', 'cancelled'))
);
--> statement-breakpoint
CREATE TABLE "user_roles" (
	"user_id" uuid NOT NULL,
	"role" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_roles_user_id_role_pk" PRIMARY KEY("user_id","role"),
	CONSTRAINT "user_roles_role_check" CHECK ("user_roles"."role" in ('admin', 'user'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX "orders_qr_token_unique" ON "orders" USING btree ("qr_token");--> statement-breakpoint
CREATE INDEX "orders_created_at_idx" ON "orders" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "orders_status_idx" ON "orders" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "user_roles_single_admin" ON "user_roles" USING btree ("role") WHERE "user_roles"."role" = 'admin';