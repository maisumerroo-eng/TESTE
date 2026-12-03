import { describe, expect, it } from "vitest";
import { isUniqueViolation, postgresError } from "@/lib/db-errors";

describe("erros do banco", () => {
  const pg = Object.assign(new Error("duplicate key"), {
    code: "23505",
    constraint_name: "affiliates_email_unique",
  });

  it("acha o erro do Postgres dentro do erro do Drizzle", () => {
    const wrapped = Object.assign(new Error('Failed query: insert into "affiliates"'), {
      cause: pg,
    });
    expect(postgresError(wrapped)).toEqual({
      code: "23505",
      constraint: "affiliates_email_unique",
    });
    expect(isUniqueViolation(wrapped)).toBe(true);
    expect(isUniqueViolation(wrapped, "affiliates_email_unique")).toBe(true);
    expect(isUniqueViolation(wrapped, "outra_constraint")).toBe(false);
  });

  it("também funciona com o erro direto e ignora erros comuns", () => {
    expect(isUniqueViolation(pg)).toBe(true);
    expect(isUniqueViolation(new Error("qualquer"))).toBe(false);
    expect(isUniqueViolation(undefined)).toBe(false);
  });
});
