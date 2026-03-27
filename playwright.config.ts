import { defineConfig } from "@playwright/test";
import { buildE2eDatabaseUrl } from "./lib/e2e-database-url";

const e2eDatabaseUrl = buildE2eDatabaseUrl(
  process.env.DATABASE_URL ?? "postgresql://edy@localhost:5432/recruitment",
);

export default defineConfig({
  testDir: "./tests/e2e",
  use: {
    baseURL: "http://127.0.0.1:3000",
    trace: "on-first-retry",
  },
  webServer: {
    command:
      "npm run db:prepare:e2e && npx next dev --hostname 127.0.0.1 --port 3000",
    env: {
      DATABASE_URL: e2eDatabaseUrl,
      NEXTAUTH_URL: "http://127.0.0.1:3000",
    },
    url: "http://127.0.0.1:3000/login",
    reuseExistingServer: true,
    timeout: 120000,
  },
});
