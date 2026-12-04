import { afterEach, describe, expect, it, vi } from "vitest";
import { assertAdmin, isAdmin } from "@/lib/admin-access.server";

function authVerifier(emailConfirmedAt: string | null = "2026-01-01T00:00:00Z") {
  return {
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: {
          user: {
            id: "owner-id",
            email: "owner@example.com",
            email_confirmed_at: emailConfirmedAt,
          },
        },
        error: null,
      }),
    },
  };
}

describe("Acesso ao painel administrativo", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("nega acesso quando o allowlist não está configurado", async () => {
    vi.stubEnv("SKULL_ADMIN_EMAIL", "");

    await expect(isAdmin("owner-id", "owner@example.com", "token", authVerifier())).resolves.toBe(
      false,
    );
  });

  it("autoriza somente a conta verificada com o e-mail explicitamente permitido", async () => {
    vi.stubEnv("SKULL_ADMIN_EMAIL", "owner@example.com");
    const verifier = authVerifier();

    await expect(isAdmin("owner-id", "OWNER@example.com", "token", verifier)).resolves.toBe(true);
    await expect(isAdmin("other-id", "other@example.com", "token", verifier)).resolves.toBe(false);
    await expect(
      isAdmin("owner-id", "owner@example.com", "token", authVerifier(null)),
    ).resolves.toBe(false);
  });

  it("rejeita chamadas administrativas de qualquer outra conta", async () => {
    vi.stubEnv("SKULL_ADMIN_EMAIL", "owner@example.com");

    await expect(
      assertAdmin("attacker-id", "attacker@example.com", "token", authVerifier()),
    ).rejects.toThrow("Acesso negado");
  });
});
