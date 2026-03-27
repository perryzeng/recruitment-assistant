import { describe, expect, it } from "vitest";
import { resolvePostLoginDestination } from "../../../components/auth/login-form";

describe("resolvePostLoginDestination", () => {
  it("ignores localhost callback urls and keeps the user on the current origin", () => {
    expect(
      resolvePostLoginDestination({
        error: undefined,
        url: "http://localhost:3000/dashboard",
      }),
    ).toBe("/dashboard");
  });

  it("falls back to the dashboard for successful sign-in", () => {
    expect(
      resolvePostLoginDestination({
        error: undefined,
        url: "https://example.com/dashboard",
      }),
    ).toBe("/dashboard");
  });
});
