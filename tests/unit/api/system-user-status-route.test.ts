import { beforeEach, describe, expect, it, vi } from "vitest";

const authMock = vi.fn();
const findUniqueMock = vi.fn();
const transactionMock = vi.fn();
const updateMock = vi.fn();
const createAuditMock = vi.fn();

vi.mock("../../../auth", () => ({
  auth: authMock,
}));

vi.mock("../../../lib/db", () => ({
  db: {
    user: {
      findUnique: findUniqueMock,
    },
    $transaction: transactionMock,
  },
}));

describe("POST /api/system/users/[id]/status", () => {
  beforeEach(() => {
    authMock.mockReset();
    findUniqueMock.mockReset();
    transactionMock.mockReset();
    updateMock.mockReset();
    createAuditMock.mockReset();
  });

  it("updates a system user's status and writes an audit log", async () => {
    authMock.mockResolvedValue({
      user: { id: "admin_1", role: "ADMIN" },
    });
    findUniqueMock.mockResolvedValue({
      id: "user_hr_1",
      status: "ACTIVE",
    });
    transactionMock.mockImplementation(async (callback) =>
      callback({
        user: {
          update: updateMock,
        },
        userAuditLog: {
          create: createAuditMock,
        },
      }),
    );
    updateMock.mockResolvedValue({
      id: "user_hr_1",
      status: "DISABLED",
    });
    createAuditMock.mockResolvedValue({
      id: "audit_1",
    });

    const { POST } = await import("../../../app/api/system/users/[id]/status/route");
    const response = await POST(
      new Request("http://localhost/api/system/users/user_hr_1/status", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: "DISABLED",
        }),
      }),
      {
        params: Promise.resolve({ id: "user_hr_1" }),
      },
    );

    expect(response.status).toBe(200);
    expect(updateMock).toHaveBeenCalledWith({
      where: { id: "user_hr_1" },
      data: { status: "DISABLED" },
    });
    expect(createAuditMock).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          targetUserId: "user_hr_1",
          actorUserId: "admin_1",
          action: "DISABLE",
        }),
      }),
    );
  });
});
