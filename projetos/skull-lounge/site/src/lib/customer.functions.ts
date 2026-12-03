import { createServerFn } from "@tanstack/react-start";
import { desc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { rateLimit } from "./rate-limit.server";
import { getDatabase } from "./database.server";
import {
  currentCustomerId,
  endCustomerSession,
  guardLoginAttempt,
  hashPassword,
  startCustomerSession,
  verifyPassword,
} from "./customer-session.server";
import { isValidCPF } from "./tickets";
import { customers, eventSettings, orders } from "../../drizzle/schema";

export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  cpf: string;
  /** "male" | "female" | "" (conta antiga sem sexo definido). */
  gender: Gender | "";
  avatar_url: string | null;
};

export type Gender = "male" | "female";
const genderSchema = z.enum(["male", "female"], {
  errorMap: () => ({ message: "Escolha homem ou mulher." }),
});

const email = z.string().trim().toLowerCase().email("E-mail inválido.").max(255);
const password = z.string().min(8, "A senha precisa ter pelo menos 8 caracteres.").max(200);
const optionalCpf = z
  .string()
  .trim()
  .refine((value) => !value || isValidCPF(value), "CPF inválido");

async function loadCustomer(id: string): Promise<Customer | null> {
  const [row] = await getDatabase()
    .select({
      id: customers.id,
      name: customers.name,
      email: customers.email,
      phone: customers.phone,
      cpf: customers.cpf,
      gender: customers.gender,
      has_avatar: sql<boolean>`${customers.avatar} is not null`,
      updated_at: customers.updatedAt,
    })
    .from(customers)
    .where(eq(customers.id, id))
    .limit(1);
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    cpf: row.cpf,
    gender: row.gender === "male" || row.gender === "female" ? row.gender : "",
    avatar_url: row.has_avatar
      ? `/api/public/conta/avatar?v=${encodeURIComponent(row.updated_at)}`
      : null,
  };
}

function requireCustomerId() {
  const id = currentCustomerId();
  if (!id) throw new Error("Entre na sua conta para continuar.");
  return id;
}

/** Conta logada (ou null). Usado pelo cabeçalho, pela página da conta e pelo checkout. */
export const getMe = createServerFn({ method: "GET" }).handler(async () => {
  const id = currentCustomerId();
  return id ? loadCustomer(id) : null;
});

export const registerCustomer = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z
      .object({
        name: z.string().trim().min(3, "Informe seu nome completo.").max(100),
        email,
        password,
        phone: z.string().trim().max(20).optional(),
        gender: genderSchema,
        cpf: optionalCpf.optional(),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    rateLimit("cadastro", 5, 10 * 60_000);
    const database = getDatabase();
    const [existing] = await database
      .select({ id: customers.id })
      .from(customers)
      .where(eq(customers.email, data.email))
      .limit(1);
    if (existing) throw new Error("Já existe uma conta com este e-mail. Entre com a sua senha.");
    const [created] = await database
      .insert(customers)
      .values({
        name: data.name,
        email: data.email,
        phone: data.phone ?? "",
        cpf: (data.cpf ?? "").replace(/\D/g, ""),
        gender: data.gender,
        passwordHash: hashPassword(data.password),
      })
      .returning({ id: customers.id });
    if (!created) throw new Error("Não foi possível criar a conta.");
    startCustomerSession(created.id);
    return loadCustomer(created.id);
  });

export const loginCustomer = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({ email, password: z.string().min(1).max(200) }).parse(data))
  .handler(async ({ data }) => {
    const id = await guardLoginAttempt(async () => {
      const [row] = await getDatabase()
        .select({ id: customers.id, hash: customers.passwordHash })
        .from(customers)
        .where(eq(customers.email, data.email))
        .limit(1);
      return row && verifyPassword(data.password, row.hash) ? row.id : null;
    });
    startCustomerSession(id);
    return loadCustomer(id);
  });

export const logoutCustomer = createServerFn({ method: "POST" }).handler(async () => {
  endCustomerSession();
  return { ok: true };
});

const avatarSchema = z.object({
  contentType: z.enum(["image/jpeg", "image/png", "image/webp"]),
  base64: z.string().min(1).max(1_500_000),
});

function decodeAvatar(upload: z.infer<typeof avatarSchema>) {
  const bytes = Buffer.from(upload.base64, "base64");
  const valid =
    (upload.contentType === "image/png" &&
      bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) ||
    (upload.contentType === "image/jpeg" && bytes[0] === 255 && bytes[1] === 216) ||
    (upload.contentType === "image/webp" &&
      bytes.toString("ascii", 0, 4) === "RIFF" &&
      bytes.toString("ascii", 8, 12) === "WEBP");
  if (!bytes.length || bytes.length > 1024 * 1024 || !valid) {
    throw new Error("Use uma foto JPG, PNG ou WebP de até 1 MB.");
  }
  return bytes;
}

export const updateProfile = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z
      .object({
        name: z.string().trim().min(3, "Informe seu nome completo.").max(100),
        phone: z.string().trim().max(20),
        cpf: optionalCpf,
        gender: genderSchema.optional(),
        avatar: avatarSchema.optional(),
        remove_avatar: z.boolean().optional(),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const id = requireCustomerId();
    const avatar = data.avatar ? decodeAvatar(data.avatar) : undefined;
    // O sexo só pode ser escolhido uma vez (contas antigas sem ele); depois, só a Skull troca.
    const current = await loadCustomer(id);
    const gender = !current?.gender && data.gender ? data.gender : undefined;
    await getDatabase()
      .update(customers)
      .set({
        name: data.name,
        phone: data.phone,
        cpf: data.cpf.replace(/\D/g, ""),
        ...(gender ? { gender } : {}),
        updatedAt: new Date().toISOString(),
        ...(avatar ? { avatar, avatarContentType: data.avatar?.contentType } : {}),
        ...(data.remove_avatar ? { avatar: null, avatarContentType: null } : {}),
      })
      .where(eq(customers.id, id));
    return loadCustomer(id);
  });

export const changePassword = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z.object({ current: z.string().min(1).max(200), next: password }).parse(data),
  )
  .handler(async ({ data }) => {
    const id = requireCustomerId();
    const database = getDatabase();
    const [row] = await database
      .select({ hash: customers.passwordHash })
      .from(customers)
      .where(eq(customers.id, id))
      .limit(1);
    if (!row || !verifyPassword(data.current, row.hash)) {
      throw new Error("A senha atual não confere.");
    }
    await database
      .update(customers)
      .set({ passwordHash: hashPassword(data.next), updatedAt: new Date().toISOString() })
      .where(eq(customers.id, id));
    return { ok: true };
  });

/** Ingressos comprados com a conta logada. */
export const getMyOrders = createServerFn({ method: "GET" }).handler(async () => {
  const id = requireCustomerId();
  return getDatabase()
    .select({
      id: orders.id,
      ticket_type: orders.ticketType,
      quantity: orders.quantity,
      items: orders.items,
      amount_cents: orders.amountCents,
      status: orders.status,
      used_at: orders.usedAt,
      event_date: orders.eventDate,
      event_title: eventSettings.title,
      created_at: orders.createdAt,
    })
    .from(orders)
    .leftJoin(eventSettings, eq(eventSettings.id, 1))
    .where(eq(orders.customerId, id))
    .orderBy(desc(orders.createdAt))
    .limit(100);
});
