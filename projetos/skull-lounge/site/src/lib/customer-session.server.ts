import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import {
  deleteCookie,
  getCookie,
  getRequest,
  getRequestIP,
  setCookie,
} from "@tanstack/react-start/server";

/**
 * Sessão do comprador. A senha fica só como hash scrypt; o cookie guarda o id da conta e a
 * validade, assinados com HMAC (SESSION_SECRET, ou um segredo derivado do banco).
 */

const COOKIE = "skull_conta";
const SESSION_SECONDS = 90 * 24 * 60 * 60;
const MAX_FAILURES = 8;
const WINDOW_MS = 15 * 60 * 1000;
const failures = new Map<string, { count: number; first: number; lockedUntil: number }>();

function secret() {
  const explicit = process.env["SESSION_SECRET"];
  if (explicit) return explicit;
  const base = process.env["NEON_DATABASE_URL"] ?? process.env["DATABASE_URL"] ?? "";
  if (!base) throw new Error("Sessão sem segredo configurado.");
  return createHash("sha256").update(`skull-conta:${base}`).digest("hex");
}

export function hashPassword(password: string) {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 64);
  return `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;
}

export function verifyPassword(password: string, stored: string) {
  const [scheme, saltB64, hashB64] = stored.split("$");
  if (scheme !== "scrypt" || !saltB64 || !hashB64) return false;
  const expected = Buffer.from(hashB64, "base64");
  const actual = scryptSync(password, Buffer.from(saltB64, "base64"), expected.length);
  return timingSafeEqual(actual, expected);
}

const sign = (payload: string) =>
  createHmac("sha256", secret()).update(payload).digest("base64url");

export function startCustomerSession(customerId: string) {
  const exp = String(Date.now() + SESSION_SECONDS * 1000);
  const payload = `${customerId}.${exp}`;
  setCookie(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    secure: new URL(getRequest().url).protocol === "https:",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export function endCustomerSession() {
  const options = {
    httpOnly: true,
    secure: new URL(getRequest().url).protocol === "https:",
    sameSite: "lax" as const,
    path: "/",
  };
  setCookie(COOKIE, "", { ...options, maxAge: 0, expires: new Date(0) });
  deleteCookie(COOKIE, options);
}

/** Id da conta logada, ou null. */
export function currentCustomerId(): string | null {
  const token = getCookie(COOKIE);
  if (!token) return null;
  const [id, exp, signature] = token.split(".");
  if (!id || !exp || !signature || !/^\d+$/.test(exp) || Number(exp) < Date.now()) return null;
  const expected = sign(`${id}.${exp}`);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return /^[0-9a-f-]{36}$/i.test(id) ? id : null;
}

/** Freio contra tentativa de senha em massa, por IP. */
export async function guardLoginAttempt<T>(attempt: () => Promise<T | null>): Promise<T> {
  const ip = getRequestIP({ xForwardedFor: true }) ?? "local";
  const now = Date.now();
  const entry = failures.get(ip);
  if (entry && entry.lockedUntil > now) {
    throw new Error("Muitas tentativas erradas. Espere 15 minutos e tente de novo.");
  }
  const result = await attempt();
  if (result === null) {
    const fresh = !entry || now - entry.first > WINDOW_MS;
    const count = fresh ? 1 : entry.count + 1;
    failures.set(ip, {
      count,
      first: fresh ? now : entry.first,
      lockedUntil: count >= MAX_FAILURES ? now + WINDOW_MS : 0,
    });
    await new Promise((resolve) => setTimeout(resolve, 500));
    throw new Error("E-mail ou senha incorretos.");
  }
  failures.delete(ip);
  return result;
}
