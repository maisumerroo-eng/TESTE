export type EncodedImage = {
  contentType: "image/jpeg" | "image/png" | "image/webp";
  base64: string;
};

const MAX_BYTES = 2 * 1024 * 1024;
const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];

function readAsBase64(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Não foi possível ler a imagem."));
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Não foi possível ler a imagem."));
        return;
      }
      resolve(reader.result.slice(reader.result.indexOf(",") + 1));
    };
    reader.readAsDataURL(blob);
  });
}

export async function encodeImage(file: File): Promise<EncodedImage> {
  return {
    contentType: file.type as EncodedImage["contentType"],
    base64: await readAsBase64(file),
  };
}

/**
 * Prepara uma foto para o Neon: aceita fotos grandes de celular, reduz para no máximo 2000px no
 * maior lado e recomprime em JPEG até caber em 2 MB.
 */
export async function prepareImage(file: File, maxSide = 2000): Promise<EncodedImage> {
  if (!ACCEPTED.includes(file.type)) throw new Error("Use JPG, PNG ou WebP.");
  if (file.size <= MAX_BYTES && file.size > 0) {
    const bitmap = await createImageBitmap(file).catch(() => null);
    const small = bitmap ? Math.max(bitmap.width, bitmap.height) <= maxSide : true;
    bitmap?.close();
    if (small) return encodeImage(file);
  }
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Seu navegador não conseguiu processar a imagem.");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  for (const quality of [0.86, 0.78, 0.68, 0.58]) {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", quality),
    );
    if (blob && blob.size <= MAX_BYTES) {
      return { contentType: "image/jpeg", base64: await readAsBase64(blob) };
    }
  }
  throw new Error("Não foi possível deixar a imagem com menos de 2 MB.");
}
