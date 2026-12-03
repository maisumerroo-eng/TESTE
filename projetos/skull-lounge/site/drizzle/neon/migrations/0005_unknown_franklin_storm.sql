ALTER TABLE "orders" ADD COLUMN "cpf_event_key" text;--> statement-breakpoint
CREATE UNIQUE INDEX "orders_cpf_event_key_unique" ON "orders" USING btree ("cpf_event_key");