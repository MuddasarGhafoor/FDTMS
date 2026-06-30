// app/provider/dashboard/page.js
import PortalLayout from "@/components/PortalLayout";
import Dashboard from "@/components/common/Dashboard";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { runQuery } from "@/lib/db";
import { getProviderStats } from "@/lib/stats";

export default async function ProviderDashboard() {
  const user = await getCurrentUser();
  if (!user || user.role !== "provider") redirect("/login");

  const providerRes = await runQuery(
    `SELECT id FROM provider WHERE person_id = $1`, 
    [user.id]
  );

  if (providerRes.length === 0) redirect("/login");

  const statsData = await getProviderStats(providerRes[0].id);

  return (
    <PortalLayout>
      <Dashboard user={user} statsData={statsData} />
    </PortalLayout>
  );
}