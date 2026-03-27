import { describe, expect, it } from "vitest";
import { buildE2eDatabaseUrl } from "../../lib/e2e-database-url";

describe("buildE2eDatabaseUrl", () => {
  it("moves e2e traffic into a dedicated schema", () => {
    expect(
      buildE2eDatabaseUrl("postgresql://edy@localhost:5432/recruitment"),
    ).toBe("postgresql://edy@localhost:5432/recruitment?schema=playwright_e2e");
  });

  it("preserves existing query params while overriding the schema", () => {
    expect(
      buildE2eDatabaseUrl(
        "postgresql://edy@localhost:5432/recruitment?sslmode=disable&schema=public",
      ),
    ).toBe(
      "postgresql://edy@localhost:5432/recruitment?sslmode=disable&schema=playwright_e2e",
    );
  });
});
