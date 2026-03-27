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
    interviewQuestion: {
      create: createMock,
    },
  },
}));

describe("POST /api/resumes/[id]/questions", () => {
  beforeEach(() => {
    authMock.mockReset();
    createMock.mockReset();
    findUniqueMock.mockReset();
  });

  it("stores a follow-up interview question for the resume", async () => {
    authMock.mockResolvedValue({
      user: { id: "user_recruiter_1" },
    });
    findUniqueMock.mockResolvedValue({
      id: "resume_chen_zhiyuan",
      jobId: "job_frontend_architect",
      questions: [
        { sortOrder: 1 },
        { sortOrder: 2 },
      ],
    });
    createMock.mockResolvedValue({
      id: "question_manual_1",
    });

    const { POST } = await import("../../../app/api/resumes/[id]/questions/route");
    const response = await POST(
      new Request("http://localhost/api/resumes/resume_chen_zhiyuan/questions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: "如果要在一个月内接手前端架构，你会先做哪些治理动作？",
          category: "TECHNICAL",
          isResumeRelated: true,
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
          jobId: "job_frontend_architect",
          question: "如果要在一个月内接手前端架构，你会先做哪些治理动作？",
          category: "TECHNICAL",
          isResumeRelated: true,
          sortOrder: 3,
        }),
      }),
    );
  });
});
