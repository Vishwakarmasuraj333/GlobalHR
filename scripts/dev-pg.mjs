import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import path from "node:path";
import fs from "node:fs";

const PORT = Number(process.env.DEV_PG_PORT ?? 5433);
const HOST = process.env.DEV_PG_HOST ?? "127.0.0.1";
const DATA_DIR = path.resolve(process.cwd(), ".pglite-data");

fs.mkdirSync(DATA_DIR, { recursive: true });

async function main() {
  const db = await PGlite.create({ dataDir: DATA_DIR });

  // Ensure standard uuid generation helpers are available
  await db.exec(`SELECT 1;`);

  const server = new PGLiteSocketServer({
    db,
    port: PORT,
    host: HOST,
    inspect: false,
  });

  // Keep local dev DB server resilient when clients disconnect abruptly (e.g. Windows ECONNRESET)
  process.on("uncaughtException", (err) => {
    if (err && (err.code === "ECONNRESET" || err.code === "EPIPE")) {
      return;
    }
    console.error("[dev-pg] Uncaught error:", err);
  });
  process.on("unhandledRejection", (reason) => {
    if (reason && (reason.code === "ECONNRESET" || reason.code === "EPIPE")) {
      return;
    }
    console.error("[dev-pg] Unhandled rejection:", reason);
  });

  await server.start();
  console.log(
    `[dev-pg] Local PostgreSQL (PGlite) listening on postgresql://postgres:postgres@${HOST}:${PORT}/postgres?schema=public&connection_limit=1&pgbouncer=true&sslmode=disable`
  );
  console.log(`[dev-pg] Data persisted at ${DATA_DIR}`);

  const shutdown = async () => {
    console.log("\n[dev-pg] Shutting down...");
    await server.stop();
    await db.close();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((err) => {
  console.error("[dev-pg] Fatal error:", err);
  process.exit(1);
});
