import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { PDFDocument } from "pdf-lib";
import QRCode from "qrcode";
import { afterEach, describe, expect, it, vi } from "vitest";
import { generateTicketPdf } from "@/lib/ticket-pdf";

const order = {
  id: "b976f88c-5709-41e6-aa44-bcd07f28a010",
  full_name: "Maria da Silva",
  ticket_type: "lounge",
  quantity: 2,
  items: [{ type: "lounge", qty: 2 }],
  event_date: "2026-12-12",
  event_title: "Skull Night",
  event_time: "23h",
  event_end_time: "5h",
  event_venue: "Skull Lounge",
  event_address: "Rua Principal, 100",
  event_city: "Goiânia",
  amount_cents: 11998,
  qr_token: "7b6cdf3a-faf0-4673-baf1-bd1ddc2af032",
};

describe("Ingresso PDF", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("gera um ingresso PDF com QR próprio e logo Skull incorporada", async () => {
    const logoBytes = Uint8Array.from(readFileSync(resolve("public", "assets", "skull-mark.png")));
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        arrayBuffer: async () => logoBytes.buffer,
      }),
    );
    const qrBytes = await QRCode.toBuffer(`SKULL:${order.qr_token}`);
    const qrDataUrl = `data:image/png;base64,${qrBytes.toString("base64")}`;

    const pdf = await generateTicketPdf(order, qrDataUrl);
    const pdfBytes = await new Promise<ArrayBuffer>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (!(reader.result instanceof ArrayBuffer)) {
          reject(new Error("O PDF de teste não foi lido como bytes."));
          return;
        }
        resolve(reader.result);
      };
      reader.onerror = () => reject(new Error("Não foi possível ler o PDF de teste."));
      reader.readAsArrayBuffer(pdf);
    });
    const document = await PDFDocument.load(pdfBytes);

    expect(pdf.type).toBe("application/pdf");
    expect(document.getPageCount()).toBe(1);
    expect(document.getPage(0)?.getWidth()).toBeCloseTo((210 * 72) / 25.4);
    expect(document.getPage(0)?.getHeight()).toBeCloseTo((85 * 72) / 25.4);
    expect(pdf.size).toBeGreaterThan(10_000);
  });

  it("não emite PDF sem a chave válida do QR de check-in", async () => {
    await expect(generateTicketPdf({ ...order, qr_token: null }, "invalid")).rejects.toThrow(
      "O código seguro do ingresso não está disponível.",
    );
  });
});
