import type { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { auth } from "../../auth";

export async function requireDashboardAccess(canAccess: (role: Role) => boolean) {
  const session = await auth();

  if (!session?.user?.role || !canAccess(session.user.role)) {
    redirect("/jobs");
  }

  return session;
}
