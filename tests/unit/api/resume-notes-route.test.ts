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

describe("POST /api/resumes/[id]/notes", () => {
  beforeEach(() => {
    authMock.mockReset();
    createMock.mockReset();
    findUniqueMock.mockReset();
  });

  it("stores a follow-up note as a resume note", async () => {
    authMock.mockResolvedValue({
      user: { id: "user_recruiter_1" },
    });
    findUniqueMock.mockResolvedValue({
      id: "resume_chen_zhiyuan",
    });
    createMock.mockResolvedValue({
      id: "note_followup_1",
    });

    const { POST } = await import("../../../app/api/resumes/[id]/notes/route");
    const response = await POST(
      new Request("http://localhost/api/resumes/resume_chen_zhiyuan/notes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          stage: "面试安排",
          content: "已与候选人确认周五晚间一面时间。",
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
          authorId: "user_recruiter_1",
          stage: "面试安排",
          content: "已与候选人确认周五晚间一面时间。",
        }),
      }),
    );
  });
});
