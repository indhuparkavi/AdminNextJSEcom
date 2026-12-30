import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { getApiToken, getTokenExpiresAt } from "@/lib/server-api";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const token = await getApiToken();
  if (!token) redirect("/login");

  return (
    <DashboardShell tokenExpiresAt={getTokenExpiresAt(token)}>
      {children}
    </DashboardShell>
  );
}
