import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("system management schema shape", () => {
  it("defines user status, audit action, and audit log models", () => {
    const schema = readFileSync(
      new URL("../../../prisma/schema.prisma", import.meta.url),
      "utf8",
    );
    const migration = readFileSync(
      new URL(
        "../../../prisma/migrations/20260327180000_system_management_backoffice/migration.sql",
        import.meta.url,
      ),
      "utf8",
    );

    expect(schema).toContain("enum UserStatus");
    expect(schema).toContain("ACTIVE");
    expect(schema).toContain("DISABLED");
    expect(schema).toMatch(/status\s+UserStatus/);
    expect(schema).toMatch(/lastLoginAt\s+DateTime\?/);
    expect(schema).toContain("model UserAuditLog");
    expect(schema).toContain("enum UserAuditAction");
    expect(schema).toContain("LOGIN");
    expect(schema).toContain("ENABLE");
    expect(schema).toContain("DISABLE");
    expect(schema).toContain("ROLE_CHANGED");
    expect(schema).toContain("PASSWORD_RESET");
    expect(migration).toContain('FOREIGN KEY ("targetUserId") REFERENCES "User"("id")');
    expect(migration).toContain("ON DELETE RESTRICT ON UPDATE CASCADE");
  });
});
