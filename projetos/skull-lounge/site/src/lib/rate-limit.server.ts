import { getRequestIP } from "@tanstack/react-start/server";

/**
 * Freio por IP para as ações que gravam no banco ou chamam a InfinitePay (cadastro, pedido,
 * pagamento). Segura robô e clique repetido; o volume de ataque grande para antes, no firewall
 * da Vercel. Vale por instância do servidor, que a Vercel reaproveita entre requisições.
 */
const buckets = new Map<string, { count: number; reset: number }>();

export const TOO_MANY = "Muitas tentativas em pouco tempo. Espere um minuto e tente de novo.";

export function rateLimit(action: string, max: number, windowMs: number) {
  const ip = getRequestIP({ xForwardedFor: true }) ?? "local";
  const key = `${action}:${ip}`;
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.reset <= now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    if (buckets.size > 5000) {
      for (const [k, v] of buckets) if (v.reset <= now) buckets.delete(k);
    }
    return;
  }
  bucket.count += 1;
  if (bucket.count > max) throw new Error(TOO_MANY);
}
