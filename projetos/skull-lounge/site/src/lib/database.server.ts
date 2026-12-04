import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../../drizzle/schema";

let connection: ReturnType<typeof postgres> | undefined;
let database: ReturnType<typeof drizzle<typeof schema>> | undefined;

function getConnectionString() {
  const url =
    process.env["NEON_DATABASE_URL"] ?? process.env["DATABASE_URL"] ?? process.env["POSTGRES_URL"];
  if (!url) {
    throw new Error(
      "Configure NEON_DATABASE_URL (ou DATABASE_URL) para conectar ao Neon Postgres.",
    );
  }
  return url;
}

export function getDatabase() {
  if (!connection) {
    connection = postgres(getConnectionString(), {
      max: 1,
      idle_timeout: 20,
      connect_timeout: 10,
      prepare: false,
    });
    database = drizzle(connection, { schema });
  }
  if (!database) throw new Error("Não foi possível inicializar a conexão com o banco.");
  return database;
}
