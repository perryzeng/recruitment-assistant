import { describe, expect, it } from "vitest";
import { parsePrismaPgConfig } from "../../../lib/db/parse-prisma-pg-config";

describe("parsePrismaPgConfig", () => {
  it("extracts schema from the database url for PrismaPg", () => {
    expect(
      parsePrismaPgConfig(
        "postgresql://edy@localhost:5432/recruitment?sslmode=disable&schema=playwright_e2e",
      ),
    ).toEqual({
      connectionString: "postgresql://edy@localhost:5432/recruitment?sslmode=disable",
      schema: "playwright_e2e",
    });
  });

  it("leaves the url unchanged when no schema param is present", () => {
    expect(
      parsePrismaPgConfig("postgresql://edy@localhost:5432/recruitment"),
    ).toEqual({
      connectionString: "postgresql://edy@localhost:5432/recruitment",
      schema: undefined,
    });
  });
});
