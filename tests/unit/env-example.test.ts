import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const envExample = readFileSync(resolve(process.cwd(), ".env.example"), "utf8");

describe(".env.example", () => {
  it("documents NEXTAUTH_URL for local authentication flows", () => {
    expect(envExample).toContain("NEXTAUTH_URL=http://127.0.0.1:3000");
  });
});
