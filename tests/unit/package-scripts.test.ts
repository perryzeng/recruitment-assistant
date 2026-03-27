import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const packageJsonPath = resolve(process.cwd(), "package.json");
const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf8")) as {
  scripts?: Record<string, string>;
};

describe("package scripts", () => {
  it("prepares the dedicated e2e schema with a forced reset and reseed", () => {
    expect(packageJson.scripts?.["db:prepare:e2e"]).toBe(
      "prisma migrate reset --force && npm run db:seed",
    );
  });
});
