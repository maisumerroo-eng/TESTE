import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import {
  deleteCookie,
  getCookie,
  getRequest,
  getRequestIP,
  setCookie,
} from "@tanstack/react-start/server";

/**
 * Sessão do painel por e-mail + senha, sem depender do Supabase.
 * - E-mail autorizado: SKULL_ADMIN_EMAIL. Senha: ADMIN_PASSWORD (gravada pelo dono no Vercel).
 * - Cookie httpOnly assinado com HMAC; trocar a senha derruba todas as sessões abertas.
 */

const COOKIE = "skull_admin";
const SESSION_SECONDS = 30 * 24 * 60 * 60;
const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000;

const failures = new Map<string, { count: number; first: number; lockedUntil: number }>();

function config() {
  return {
    email: process.env["SKULL_ADMIN_EMAIL"]?.trim().toLowerCase() ?? "",
    password: process.env["ADMIN_PASSWORD"] ?? "",
  };
}

export const isAdminLoginConfigured = () => {
  const { email, password } = config();
  return Boolean(email && password);
};

function sign(payload: string) {
  const { email, password } = config();
  const key = createHash("sha256").update(`skull-admin:${email}:${password}`).digest();
  return createHmac("sha256", key).update(payload).digest("base64url");
}

function sameSecret(a: string, b: string) {
  return timingSafeEqual(
    createHash("sha256").update(a).digest(),
    createHash("sha256").update(b).digest(),
  );
}

export function hasValidAdminSession() {
  if (!isAdminLoginConfigured()) return false;
  const token = getCookie(COOKIE);
  if (!token) return false;
  const [exp, signature] = token.split(".");
  if (!exp || !signature || !/^\d+$/.test(exp) || Number(exp) < Date.now()) return false;
  return sameSecret(signature, sign(exp));
}

export async function loginAdmin(emailInput: string, passwordInput: string) {
  const { email, password } = config();
  if (!email || !password) {
    throw new Error("A senha do painel ainda não foi definida no servidor (ADMIN_PASSWORD).");
  }
  const ip = getRequestIP({ xForwardedFor: true }) ?? "local";
  const now = Date.now();
  const entry = failures.get(ip);
  if (entry && entry.lockedUntil > now) {
    throw new Error("Muitas tentativas erradas. Espere 15 minutos e tente de novo.");
  }

  const ok = emailInput.trim().toLowerCase() === email && sameSecret(passwordInput, password);
  if (!ok) {
    const fresh = !entry || now - entry.first > WINDOW_MS;
    const count = fresh ? 1 : entry.count + 1;
    failures.set(ip, {
      count,
      first: fresh ? now : entry.first,
      lockedUntil: count >= MAX_FAILURES ? now + WINDOW_MS : 0,
    });
    await new Promise((resolve) => setTimeout(resolve, 600));
    throw new Error("E-mail ou senha incorretos.");
  }

  failures.delete(ip);
  const exp = String(now + SESSION_SECONDS * 1000);
  setCookie(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true,
    secure: new URL(getRequest().url).protocol === "https:",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export function logoutAdmin() {
  // Mesmos atributos do login, senão o navegador trata como outro cookie e não apaga.
  const options = {
    httpOnly: true,
    secure: new URL(getRequest().url).protocol === "https:",
    sameSite: "lax" as const,
    path: "/",
  };
  setCookie(COOKIE, "", { ...options, maxAge: 0, expires: new Date(0) });
  deleteCookie(COOKIE, options);
}
