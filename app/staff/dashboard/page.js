// app/staff/dashboard/page.js
import PortalLayout from "@/components/PortalLayout";
import Dashboard from "@/components/common/Dashboard";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getGlobalRequestStats } from "@/lib/stats";

export default async function StaffDashboard() {
  const user = await getCurrentUser();
  if (!user || user.role !== "staff") redirect("/login");

  const statsData = await getGlobalRequestStats();

  return (
    <PortalLayout>
      <Dashboard user={user} statsData={statsData} />
    </PortalLayout>
  );
}