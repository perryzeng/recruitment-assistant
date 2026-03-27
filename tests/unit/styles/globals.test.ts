import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("globals.css", () => {
  it("defines the shared application layout classes", () => {
    const css = readFileSync(new URL("../../../app/globals.css", import.meta.url), "utf8");

    expect(css).toContain(".auth-shell");
    expect(css).toContain(".auth-card");
    expect(css).toContain(".job-form");
    expect(css).toContain(".job-list");
  });
});
