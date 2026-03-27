import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("prototype schema shape", () => {
  it("defines interview, note, and structured question models", () => {
    const schema = readFileSync(
      new URL("../../../prisma/schema.prisma", import.meta.url),
      "utf8",
    );

    expect(schema).toContain("model InterviewQuestion");
    expect(schema).toContain("model ResumeNote");
    expect(schema).toContain("model AiInterview");
    expect(schema).toContain("aiPros");
    expect(schema).toContain("aiCons");
    expect(schema).toContain("assignedToId");
    expect(schema).toContain("interviewerId");
  });
});
