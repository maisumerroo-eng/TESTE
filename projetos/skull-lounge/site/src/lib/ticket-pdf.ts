import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import QRCode from "qrcode";
import { describeOrder, formatBRL } from "./tickets";
import { formatDateParts } from "./dates";

type PdfOrder = {
  id: string;
  full_name: string;
  ticket_type: string;
  quantity: number;
  items: unknown;
  event_date: string | null;
  event_title: string;
  event_time: string;
  event_end_time: string;
  event_venue: string;
  event_address: string;
  event_city: string;
  amount_cents: number;
  qr_token: string | null;
};

const MM = 72 / 25.4;
const PAGE_WIDTH = 210 * MM;
const PAGE_HEIGHT = 85 * MM;
const GOLD = rgb(0.83, 0.69, 0.31);
const WHITE = rgb(0.96, 0.95, 0.91);
const MUTED = rgb(0.62, 0.62, 0.66);
const BACKGROUND = rgb(0.06, 0.06, 0.08);

function dataUrlToBytes(dataUrl: string) {
  const encoded = dataUrl.split(",")[1];
  if (!encoded) throw new Error("O QR Code do ingresso está inválido.");
  return Uint8Array.from(atob(encoded), (character) => character.charCodeAt(0));
}

function drawFittedText(
  page: Awaited<ReturnType<PDFDocument["getPages"]>>[number],
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  font: Awaited<ReturnType<PDFDocument["embedFont"]>>,
  size: number,
  color: ReturnType<typeof rgb>,
) {
  let fitted = text;
  while (fitted.length > 1 && font.widthOfTextAtSize(fitted, size) > maxWidth) {
    fitted = `${fitted.slice(0, -2)}…`;
  }
  page.drawText(fitted, { x, y, size, font, color, maxWidth });
}

export async function generateTicketPdf(order: PdfOrder, qrDataUrl: string) {
  if (!order.qr_token) throw new Error("O código seguro do ingresso não está disponível.");

  const document = await PDFDocument.create();
  const page = document.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  const regular = await document.embedFont(StandardFonts.Helvetica);
  const bold = await document.embedFont(StandardFonts.HelveticaBold);
  const inset = 11 * MM;
  const dividerX = 151 * MM;

  page.drawRectangle({
    x: 0,
    y: 0,
    width: PAGE_WIDTH,
    height: PAGE_HEIGHT,
    color: BACKGROUND,
  });
  page.drawRectangle({
    x: 4 * MM,
    y: 4 * MM,
    width: PAGE_WIDTH - 8 * MM,
    height: PAGE_HEIGHT - 8 * MM,
    borderColor: GOLD,
    borderWidth: 0.8,
    color: BACKGROUND,
  });

  const logoResponse = await fetch("/assets/skull-mark.png");
  if (!logoResponse.ok) throw new Error("Não foi possível carregar a logo do ingresso.");
  const logo = await document.embedPng(await logoResponse.arrayBuffer());
  const logoSize = 13 * MM;
  page.drawImage(logo, {
    x: inset,
    y: PAGE_HEIGHT - 18 * MM - logoSize,
    width: logoSize,
    height: logoSize,
  });

  page.drawText("SKULL LOUNGE & NIGHTCLUB", {
    x: inset + logoSize + 3 * MM,
    y: PAGE_HEIGHT - 13 * MM,
    size: 9,
    font: bold,
    color: GOLD,
  });
  page.drawText("INGRESSO OFICIAL", {
    x: inset + logoSize + 3 * MM,
    y: PAGE_HEIGHT - 19 * MM,
    size: 7,
    font: regular,
    color: MUTED,
  });

  const titleY = PAGE_HEIGHT - 36 * MM;
  drawFittedText(
    page,
    order.event_title || "Evento Skull",
    inset,
    titleY,
    dividerX - inset - 7 * MM,
    bold,
    19,
    WHITE,
  );
  page.drawText("CONVIDADO", {
    x: inset,
    y: PAGE_HEIGHT - 46 * MM,
    size: 6.5,
    font: regular,
    color: MUTED,
  });
  drawFittedText(page, order.full_name, inset, PAGE_HEIGHT - 52 * MM, 64 * MM, bold, 11, WHITE);

  const fields = [
    {
      label: "DATA",
      value: order.event_date ? formatDateParts(order.event_date).long : "A anunciar",
    },
    {
      label: "HORÁRIO",
      value: [order.event_time, order.event_end_time].filter(Boolean).join(" - ") || "A anunciar",
    },
    { label: "INGRESSO", value: describeOrder(order) },
  ];
  const fieldY = PAGE_HEIGHT - 67 * MM;
  const fieldXs = [inset, inset + 39 * MM, inset + 77 * MM];
  const thirdFieldX = inset + 77 * MM;
  const fieldWidths = [36 * MM, 36 * MM, dividerX - thirdFieldX - 7 * MM];
  fields.forEach((field, index) => {
    const x = fieldXs[index]!;
    const width = fieldWidths[index]!;
    page.drawText(field.label, {
      x,
      y: fieldY + 6 * MM,
      size: 6,
      font: regular,
      color: MUTED,
    });
    drawFittedText(page, field.value, x, fieldY, width, bold, 8, WHITE);
  });

  const venue = [order.event_venue, order.event_address, order.event_city]
    .filter(Boolean)
    .join(" · ");
  drawFittedText(
    page,
    venue || "Local do evento a anunciar",
    inset,
    8 * MM,
    dividerX - inset - 7 * MM,
    regular,
    6.5,
    MUTED,
  );

  for (let y = 8 * MM; y < PAGE_HEIGHT - 8 * MM; y += 7) {
    page.drawLine({
      start: { x: dividerX, y },
      end: { x: dividerX, y: y + 3 },
      thickness: 0.8,
      color: MUTED,
    });
  }

  const qrBytes = dataUrlToBytes(qrDataUrl);
  const qrImage = await document.embedPng(qrBytes);
  const qrSize = 32 * MM;
  const stubCenter = (dividerX + PAGE_WIDTH - 4 * MM) / 2;
  page.drawRectangle({
    x: stubCenter - qrSize / 2 - 2 * MM,
    y: PAGE_HEIGHT / 2 - qrSize / 2 - 2 * MM,
    width: qrSize + 4 * MM,
    height: qrSize + 4 * MM,
    color: rgb(1, 1, 1),
  });
  page.drawImage(qrImage, {
    x: stubCenter - qrSize / 2,
    y: PAGE_HEIGHT / 2 - qrSize / 2,
    width: qrSize,
    height: qrSize,
  });
  const ticketCode = order.qr_token.toUpperCase();
  const codeWidth = bold.widthOfTextAtSize(ticketCode, 6.5);
  page.drawText(ticketCode, {
    x: stubCenter - codeWidth / 2,
    y: PAGE_HEIGHT / 2 - qrSize / 2 - 7 * MM,
    size: 6.5,
    font: bold,
    color: GOLD,
  });
  const instruction = "APRESENTE ESTE QR NA ENTRADA";
  const instructionWidth = regular.widthOfTextAtSize(instruction, 5.5);
  page.drawText(instruction, {
    x: stubCenter - instructionWidth / 2,
    y: 9 * MM,
    size: 5.5,
    font: regular,
    color: MUTED,
  });
  page.drawText(`VALOR ${formatBRL(order.amount_cents)}`, {
    x: inset,
    y: 18 * MM,
    size: 6.5,
    font: regular,
    color: MUTED,
  });

  const pdfBytes = new Uint8Array(await document.save());
  return new Blob([pdfBytes.buffer], { type: "application/pdf" });
}
