import { describe, expect, it } from "vitest";
import { createJobSchema } from "../../../lib/validators/job";

describe("createJobSchema", () => {
  it("parses the required job fields", () => {
    const result = createJobSchema.parse({
      title: "Frontend Engineer",
      description: "Build the dashboard",
      requirements: "React",
      departmentId: "dep_123",
    });

    expect(result).toEqual({
      title: "Frontend Engineer",
      description: "Build the dashboard",
      requirements: "React",
      departmentId: "dep_123",
    });
  });
});
