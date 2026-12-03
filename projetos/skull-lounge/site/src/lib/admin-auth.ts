import { createMiddleware, createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  hasValidAdminSession,
  isAdminLoginConfigured,
  loginAdmin,
  logoutAdmin,
} from "./admin-session.server";

/** Middleware das funções do painel: só passa com sessão válida. */
export const requireAdmin = createMiddleware({ type: "function" }).server(async ({ next }) => {
  if (!hasValidAdminSession()) throw new Error("Acesso negado. Entre no painel de novo.");
  return next({ context: { admin: true as const } });
});

export const getAdminSession = createServerFn({ method: "GET" }).handler(async () => ({
  isAdmin: hasValidAdminSession(),
  configured: isAdminLoginConfigured(),
}));

export const adminLogin = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z.object({ email: z.string().trim().max(255), password: z.string().max(200) }).parse(data),
  )
  .handler(async ({ data }) => {
    await loginAdmin(data.email, data.password);
    return { ok: true };
  });

export const adminLogout = createServerFn({ method: "POST" }).handler(async () => {
  logoutAdmin();
  return { ok: true };
});
