import { beforeEach, describe, expect, it, vi } from "vitest";

const authMock = vi.fn();
const createMock = vi.fn();
const findUniqueMock = vi.fn();

vi.mock("../../../auth", () => ({
  auth: authMock,
}));

vi.mock("../../../lib/db", () => ({
  db: {
    resume: {
      findUnique: findUniqueMock,
    },
    resumeNote: {
      create: createMock,
    },
  },
}));

describe("POST /api/resumes/[id]/salary-review", () => {
  beforeEach(() => {
    authMock.mockReset();
    createMock.mockReset();
    findUniqueMock.mockReset();
  });

  it("stores hr salary feedback as a resume note", async () => {
    authMock.mockResolvedValue({
      user: { id: "user_hr_1" },
    });
    findUniqueMock.mockResolvedValue({
      id: "resume_chen_zhiyuan",
    });
    createMock.mockResolvedValue({
      id: "note_salary_1",
    });

    const { POST } = await import("../../../app/api/resumes/[id]/salary-review/route");
    const response = await POST(
      new Request("http://localhost/api/resumes/resume_chen_zhiyuan/salary-review", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currentSalary: "28K",
          expectedSalary: "35K",
          proposedOffer: "31K",
          decision: "发放 Offer",
          summary: "候选人方向清晰，建议先按 31K 推进。",
        }),
      }),
      {
        params: Promise.resolve({ id: "resume_chen_zhiyuan" }),
      },
    );

    expect(response.status).toBe(201);
    expect(createMock).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          resumeId: "resume_chen_zhiyuan",
          authorId: "user_hr_1",
          stage: "人资评价",
        }),
      }),
    );
  });
});
