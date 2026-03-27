import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  compareMock,
  findUniqueMock,
  updateManyMock,
  createMock,
  transactionMock,
  getServerSessionMock,
} = vi.hoisted(() => ({
  compareMock: vi.fn(),
  findUniqueMock: vi.fn(),
  updateManyMock: vi.fn(),
  createMock: vi.fn(),
  transactionMock: vi.fn(),
  getServerSessionMock: vi.fn(),
}));

vi.mock("bcryptjs", () => ({
  compare: compareMock,
}));

vi.mock("/Users/edy/ai/test01/lib/db", () => ({
  db: {
    user: {
      findUnique: findUniqueMock,
      updateMany: updateManyMock,
    },
    userAuditLog: {
      create: createMock,
    },
    $transaction: transactionMock,
  },
}));

vi.mock("next-auth/next", () => ({
  getServerSession: getServerSessionMock,
}));

import {
  authenticateCredentials,
  auth,
  recordSuccessfulLogin,
} from "../../../auth";

describe("auth flow", () => {
  beforeEach(() => {
    process.env.NEXTAUTH_SECRET = "test-secret";
    compareMock.mockReset();
    findUniqueMock.mockReset();
    updateManyMock.mockReset();
    createMock.mockReset();
    transactionMock.mockReset();
    getServerSessionMock.mockReset();
  });

  it("rejects disabled users before password verification", async () => {
    findUniqueMock.mockResolvedValue({
      id: "user_1",
      name: "Disabled User",
      email: "disabled@example.com",
      passwordHash: "hash",
      role: "ADMIN",
      status: "DISABLED",
    });

    const result = await authenticateCredentials({
      email: "disabled@example.com",
      password: "password123",
    });

    expect(result).toBeNull();
    expect(compareMock).not.toHaveBeenCalled();
    expect(transactionMock).not.toHaveBeenCalled();
  });

  it("records lastLoginAt and a LOGIN audit entry for a successful login", async () => {
    transactionMock.mockImplementation(async (callback) =>
      callback({
        user: {
          updateMany: updateManyMock,
        },
        userAuditLog: {
          create: createMock,
        },
      }),
    );
    updateManyMock.mockResolvedValue({ count: 1 });
    createMock.mockResolvedValue({ id: "audit_1" });

    const result = await recordSuccessfulLogin("user_1");
    const updateCall = updateManyMock.mock.calls[0]?.[0];
    const loginAt = updateCall?.data?.lastLoginAt as Date | undefined;

    expect(result).toBeInstanceOf(Date);
    expect(loginAt).toBeInstanceOf(Date);
    expect(result).toBe(loginAt);
    expect(updateCall).toEqual({
      where: {
        id: "user_1",
        status: "ACTIVE",
      },
      data: {
        lastLoginAt: loginAt,
      },
    });
    expect(createMock).toHaveBeenCalledWith({
      data: {
        targetUserId: "user_1",
        actorUserId: "user_1",
        action: "LOGIN",
      },
    });
  });

  it("fails closed when the user becomes disabled before the login update", async () => {
    transactionMock.mockImplementation(async (callback) =>
      callback({
        user: {
          updateMany: updateManyMock,
        },
        userAuditLog: {
          create: createMock,
        },
      }),
    );
    updateManyMock.mockResolvedValue({ count: 0 });

    const result = await recordSuccessfulLogin("user_1");

    expect(result).toBeNull();
    expect(createMock).not.toHaveBeenCalled();
  });

  it("refreshes session state from the database and rejects disabled sessions", async () => {
    getServerSessionMock.mockResolvedValue({
      user: {
        id: "user_1",
        role: "RECRUITER",
      },
    });

    findUniqueMock.mockResolvedValue({
      id: "user_1",
      role: "HR_MANAGER",
      status: "ACTIVE",
    });

    const activeSession = await auth();

    expect(activeSession?.user.role).toBe("HR_MANAGER");
    expect(activeSession?.user.status).toBe("ACTIVE");
    expect(findUniqueMock).toHaveBeenCalledWith({
      where: {
        id: "user_1",
      },
      select: {
        id: true,
        role: true,
        status: true,
      },
    });

    findUniqueMock.mockResolvedValue({
      id: "user_1",
      role: "ADMIN",
      status: "DISABLED",
    });

    await expect(auth()).resolves.toBeNull();
  });
});
