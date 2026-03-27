import type { Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { auth } from "../../../auth";
import { canManageJobs } from "../../../lib/access/roles";
import { db } from "../../../lib/db";
import { createJobSchema } from "../../../lib/validators/job";

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user || !canManageJobs(session.user.role as Role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let payload: Record<string, unknown>;

  try {
    payload = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  let input;

  try {
    input = createJobSchema.parse(payload);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Invalid job" },
      { status: 400 },
    );
  }

  const job = await db.job.create({
    data: {
      title: input.title,
      description: input.description,
      requirements: input.requirements,
      departmentId: input.departmentId,
      createdById: session.user.id as string,
    },
    include: {
      department: true,
    },
  });

  return NextResponse.json(job, { status: 201 });
}
