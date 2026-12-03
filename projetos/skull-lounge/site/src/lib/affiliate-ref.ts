/**
 * Guarda o código do afiliado no aparelho por 30 dias. Assim a indicação vale mesmo que a pessoa
 * abra o link, navegue pelo site (home, ingressos...) e só compre depois.
 */
const KEY = "skull_af";
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
export const AFFILIATE_CODE_RE = /^[A-Z0-9-]{4,32}$/i;

export function rememberAffiliate(code: string | null | undefined) {
  if (!code || !AFFILIATE_CODE_RE.test(code)) return;
  try {
    localStorage.setItem(KEY, JSON.stringify({ code: code.toUpperCase(), at: Date.now() }));
  } catch {
    /* navegador sem armazenamento: o código ainda vale pela URL */
  }
}

export function savedAffiliate(): string | undefined {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return undefined;
    const { code, at } = JSON.parse(raw) as { code?: string; at?: number };
    if (!code || !at || Date.now() - at > MAX_AGE_MS || !AFFILIATE_CODE_RE.test(code)) {
      localStorage.removeItem(KEY);
      return undefined;
    }
    return code;
  } catch {
    return undefined;
  }
}

/** Código inválido (afiliado apagado, link errado): esquece para não ficar tentando. */
export function forgetAffiliate() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* sem armazenamento */
  }
}
