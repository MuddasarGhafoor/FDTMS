// app/admin/dashboard/page.js
import PortalLayout from "@/components/PortalLayout";
import Dashboard from "@/components/common/Dashboard";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getAdminStats } from "@/lib/stats";

export default async function AdminDashboard() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") redirect("/login");

  const statsData = await getAdminStats();

  return (
    <PortalLayout>
      <Dashboard user={user} statsData={statsData} />
    </PortalLayout>
  );
}