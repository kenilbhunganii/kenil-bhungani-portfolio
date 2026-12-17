import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "./schema";
const g = globalThis as unknown as { __pool?: mysql.Pool };
function make() {
  const uri = process.env.DATABASE_URL;
  if (!uri) throw new Error("DATABASE_URL is not set. Copy .env.example to .env and fill it in.");
  // MySQL 8's default auth needs public-key retrieval on non-TLS connections; only allow that for a database on this machine.
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(new URL(uri).hostname);
  return mysql.createPool({ uri, connectionLimit: 5, timezone: "Z", ...(local ? { allowPublicKeyRetrieval: true } : {}) } as mysql.PoolOptions);
}
export const pool = (g.__pool ??= make());
pool.on("connection", (c) => { void (c as unknown as { query(q: string): void }).query("SET time_zone = '+00:00'"); });
export const db = drizzle(pool, { schema, mode: "default" });
export { schema };
