import { describe, expect, it } from "vitest";
import playwrightConfig from "../../playwright.config";

describe("playwright config", () => {
  it("prepares the database before starting the e2e web server", () => {
    expect(playwrightConfig.webServer?.command).toContain(
      "npm run db:prepare:e2e",
    );
  });
});
