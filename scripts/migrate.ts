import "dotenv/config";
import { migrate } from "drizzle-orm/mysql2/migrator";
import { db, pool } from "../src/db";
migrate(db, { migrationsFolder: "drizzle" })
  .then(() => { console.log("Migrations applied."); return pool.end(); })
  .catch((e) => { console.error(e); process.exit(1); });
