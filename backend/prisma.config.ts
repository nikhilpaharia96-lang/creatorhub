import { defineConfig } from "prisma/config";

// Prisma 7 no longer loads .env automatically. Node has built-in support
// (process.loadEnvFile), so no dotenv dependency is needed. Missing file is
// fine: in Docker/CI the variables come from the real environment.
try {
  process.loadEnvFile();
} catch {
  // no .env file present
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env.DATABASE_URL,
  },
});
