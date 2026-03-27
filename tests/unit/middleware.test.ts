import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import middleware from "../../middleware";

describe("middleware", () => {
  it("redirects unauthenticated dashboard requests using forwarded public origin", () => {
    const request = new NextRequest("http://127.0.0.1:3000/dashboard", {
      headers: {
        "x-forwarded-host": "public.example.com",
        "x-forwarded-proto": "https",
      },
    });
    const response = middleware(request);

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "https://public.example.com/login",
    );
  });
});
