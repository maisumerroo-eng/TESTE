-- O QR Code de um pedido nunca muda: do pagamento até o check-in no dia da festa.
CREATE OR REPLACE FUNCTION orders_qr_token_immutable() RETURNS trigger AS $$
BEGIN
  IF NEW.qr_token IS DISTINCT FROM OLD.qr_token THEN
    RAISE EXCEPTION 'O QR Code de um pedido não pode ser alterado (pedido %).', OLD.id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
--> statement-breakpoint
DROP TRIGGER IF EXISTS orders_qr_token_immutable ON orders;
--> statement-breakpoint
CREATE TRIGGER orders_qr_token_immutable
  BEFORE UPDATE OF qr_token ON orders
  FOR EACH ROW EXECUTE FUNCTION orders_qr_token_immutable();
