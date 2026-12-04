ALTER TABLE "orders" ADD COLUMN "payment_idempotency_key" text;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "pix_copy_paste" text;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "pix_qr_code_base64" text;--> statement-breakpoint
CREATE UNIQUE INDEX "orders_payment_idempotency_key_unique" ON "orders" USING btree ("payment_idempotency_key");