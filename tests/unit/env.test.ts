import { describe, expect, it } from "vitest";
import { loadDatabaseUrl, loadEnv } from "../../lib/env";

describe("loadEnv", () => {
  it("returns required runtime configuration", () => {
    const originalEnv = {
      DATABASE_URL: process.env.DATABASE_URL,
      NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
      ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY,
      UPLOAD_DIR: process.env.UPLOAD_DIR,
    };

    process.env.DATABASE_URL =
      "postgresql://postgres:postgres@localhost:5432/recruitment";
    process.env.NEXTAUTH_SECRET = "secret";
    process.env.ANTHROPIC_API_KEY = "key";
    process.env.UPLOAD_DIR = "/tmp/uploads";

    try {
      expect(loadEnv()).toEqual({
        DATABASE_URL:
          "postgresql://postgres:postgres@localhost:5432/recruitment",
        NEXTAUTH_SECRET: "secret",
        ANTHROPIC_API_KEY: "key",
        UPLOAD_DIR: "/tmp/uploads",
      });
    } finally {
      for (const [key, value] of Object.entries(originalEnv)) {
        if (value === undefined) {
          delete process.env[key];
        } else {
          process.env[key] = value;
        }
      }
    }
  });
});

describe("loadDatabaseUrl", () => {
  it("returns the database url and restores process env", () => {
    const originalDatabaseUrl = process.env.DATABASE_URL;

    process.env.DATABASE_URL =
      "postgresql://postgres:postgres@localhost:5432/recruitment";

    try {
      expect(loadDatabaseUrl()).toBe(
        "postgresql://postgres:postgres@localhost:5432/recruitment",
      );
    } finally {
      if (originalDatabaseUrl === undefined) {
        delete process.env.DATABASE_URL;
      } else {
        process.env.DATABASE_URL = originalDatabaseUrl;
      }
    }
  });

  it("throws when the database url is missing", () => {
    const originalDatabaseUrl = process.env.DATABASE_URL;

    delete process.env.DATABASE_URL;

    try {
      expect(() => loadDatabaseUrl()).toThrow("Missing required env var: DATABASE_URL");
    } finally {
      if (originalDatabaseUrl === undefined) {
        delete process.env.DATABASE_URL;
      } else {
        process.env.DATABASE_URL = originalDatabaseUrl;
      }
    }
  });
});
