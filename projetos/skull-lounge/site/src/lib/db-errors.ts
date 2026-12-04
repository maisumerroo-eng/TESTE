/**
 * Erro do Postgres dentro do erro do Drizzle. As versões novas do Drizzle embrulham o erro do
 * banco ("Failed query: ...") e o código/constraint ficam em `cause`.
 */
export function postgresError(error: unknown): { code?: string; constraint?: string } {
  let current: unknown = error;
  for (let depth = 0; current && depth < 4; depth++) {
    if (typeof current === "object") {
      const e = current as Record<string, unknown>;
      if (typeof e["code"] === "string" && /^[0-9A-Z]{5}$/.test(e["code"])) {
        const constraint =
          typeof e["constraint_name"] === "string"
            ? e["constraint_name"]
            : typeof e["constraint"] === "string"
              ? e["constraint"]
              : undefined;
        return { code: e["code"], ...(constraint ? { constraint } : {}) };
      }
      current = e["cause"];
    } else break;
  }
  return {};
}

export const isUniqueViolation = (error: unknown, constraint?: string) => {
  const pg = postgresError(error);
  return pg.code === "23505" && (!constraint || pg.constraint === constraint);
};
