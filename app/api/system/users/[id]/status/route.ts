import { NextResponse } from "next/server";
import { auth } from "../../../../../../auth";
import { db } from "../../../../../../lib/db";
import { canManageSystemUsers } from "../../../../../../lib/access/roles";

function isUserStatus(value: string): value is "ACTIVE" | "DISABLED" {
  return value === "ACTIVE" || value === "DISABLED";
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();

  if (!session?.user?.id || !session.user.role || !canManageSystemUsers(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await request.json()) as { status?: string };

  if (!body.status || !isUserStatus(body.status)) {
    return NextResponse.json({ error: "Invalid status payload" }, { status: 400 });
  }
  const nextStatus = body.status;

  const { id } = await params;
  const targetUser = await db.user.findUnique({
    where: { id },
    select: {
      id: true,
      status: true,
    },
  });

  if (!targetUser) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  await db.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: targetUser.id },
      data: { status: nextStatus },
    });

    await tx.userAuditLog.create({
      data: {
        targetUserId: targetUser.id,
        actorUserId: session.user.id,
        action: nextStatus === "ACTIVE" ? "ENABLE" : "DISABLE",
        detail: nextStatus === "ACTIVE" ? "后台用户已启用。" : "后台用户已禁用。",
      },
    });
  });

  return NextResponse.json({ ok: true }, { status: 200 });
}
