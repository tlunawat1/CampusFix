import { Pool } from "pg";
import { createApp } from "./app.js";
import { env } from "./config/env.js";

const pool = new Pool({ connectionString: env.DATABASE_URL });
const app = createApp(pool);
const server = app.listen(env.API_PORT, () => {
  console.log(`CampusFix API listening on http://localhost:${env.API_PORT}`);
});

async function shutdown() {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
