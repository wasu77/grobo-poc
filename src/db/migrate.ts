// Uruchamia migracje z katalogu ./drizzle. Użycie: npm run db:migrate
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";

async function main() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  await migrate(drizzle(pool), { migrationsFolder: "./drizzle" });
  await pool.end();
  console.log("Migracje zastosowane.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
