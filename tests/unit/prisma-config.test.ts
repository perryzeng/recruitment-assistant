import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

const envFilePath = resolve(process.cwd(), ".env");
const envFile = readFileSync(envFilePath, "utf8");
const databaseUrlFromEnvFile = envFile
  .split("\n")
  .find((line) => line.startsWith("DATABASE_URL="))
  ?.slice("DATABASE_URL=".length);

describe("prisma config", () => {
  afterEach(() => {
    vi.resetModules();
  });

  it("loads DATABASE_URL from .env when the shell environment is empty", async () => {
    const originalDatabaseUrl = process.env.DATABASE_URL;

    delete process.env.DATABASE_URL;
    vi.resetModules();

    const { default: prismaConfig } = await import("../../prisma.config");

    process.env.DATABASE_URL = originalDatabaseUrl;

    expect(databaseUrlFromEnvFile).toBeTruthy();
    expect(prismaConfig.datasource.url).toBe(databaseUrlFromEnvFile);
  });
});
