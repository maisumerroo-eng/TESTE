CREATE TABLE "content_images" (
	"path" text PRIMARY KEY NOT NULL,
	"image" "bytea" NOT NULL,
	"content_type" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "night_photos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"event_date" date NOT NULL,
	"image_path" text NOT NULL,
	"published" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "upcoming_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"date" date NOT NULL,
	"time" text NOT NULL,
	"venue" text NOT NULL,
	"address" text NOT NULL,
	"city" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"image_path" text NOT NULL,
	"published" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "orders" DROP CONSTRAINT "orders_ticket_type_check";--> statement-breakpoint
ALTER TABLE "night_photos" ADD CONSTRAINT "night_photos_image_path_content_images_path_fk" FOREIGN KEY ("image_path") REFERENCES "public"."content_images"("path") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "upcoming_events" ADD CONSTRAINT "upcoming_events_image_path_content_images_path_fk" FOREIGN KEY ("image_path") REFERENCES "public"."content_images"("path") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "night_photos_event_date_idx" ON "night_photos" USING btree ("event_date");--> statement-breakpoint
CREATE INDEX "upcoming_events_date_idx" ON "upcoming_events" USING btree ("date");--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_ticket_type_check" CHECK ("orders"."ticket_type" in ('entrada_masculino', 'entrada_feminino', 'lounge', 'lounge_feminino'));