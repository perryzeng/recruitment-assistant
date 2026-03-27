import { describe, expect, it, vi, beforeEach } from "vitest";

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

describe("POST /api/resumes/[id]/review", () => {
  beforeEach(() => {
    authMock.mockReset();
    createMock.mockReset();
    findUniqueMock.mockReset();
  });

  it("stores interviewer feedback as a resume note", async () => {
    authMock.mockResolvedValue({
      user: { id: "user_interviewer_1" },
    });
    findUniqueMock.mockResolvedValue({
      id: "resume_chen_zhiyuan",
    });
    createMock.mockResolvedValue({
      id: "note_review_1",
    });

    const { POST } = await import("../../../app/api/resumes/[id]/review/route");
    const response = await POST(
      new Request("http://localhost/api/resumes/resume_chen_zhiyuan/review", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          overallScore: 4,
          recommendation: "推进二面",
          strengths: "技术深度扎实",
          risks: "沟通略显紧张",
          summary: "建议进入下一轮技术面。",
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
          authorId: "user_interviewer_1",
          stage: "面试评价",
        }),
      }),
    );
  });
});
