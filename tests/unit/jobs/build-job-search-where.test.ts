import { describe, expect, it } from "vitest";
import { buildJobSearchWhere } from "../../../lib/jobs/build-job-search-where";

describe("buildJobSearchWhere", () => {
  it("returns undefined for an empty keyword", () => {
    expect(buildJobSearchWhere("   ")).toBeUndefined();
  });

  it("builds a case-insensitive search across jobs and candidate names", () => {
    expect(buildJobSearchWhere("前端")).toEqual({
      OR: [
        { title: { contains: "前端", mode: "insensitive" } },
        { description: { contains: "前端", mode: "insensitive" } },
        { department: { name: { contains: "前端", mode: "insensitive" } } },
        {
          resumes: {
            some: {
              candidateName: { contains: "前端", mode: "insensitive" },
            },
          },
        },
      ],
    });
  });
});
