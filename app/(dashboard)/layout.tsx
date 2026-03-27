import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { auth } from "../../auth";
import { AppShell } from "../../components/app/app-shell";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  return await AppShell({
    children,
    currentUser: {
      name: session.user.name,
      email: session.user.email,
      role: session.user.role,
    },
  });
}
