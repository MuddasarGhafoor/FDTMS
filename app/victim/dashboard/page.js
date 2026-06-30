// app/victim/dashboard/page.js
import PortalLayout from "@/components/PortalLayout";
import Dashboard from "@/components/common/Dashboard";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { runQuery } from "@/lib/db";
import { getVictimRequestStats } from "@/lib/stats";

export default async function VictimDashboard() {
  const user = await getCurrentUser();
  if (!user || user.role !== "victim") redirect("/login");

  const victimId = await runQuery(`SELECT id FROM victim WHERE person_id = $1`, [ user.id ]);
  const statsData = await getVictimRequestStats(victimId[0].id);

  return (
    <PortalLayout><Dashboard user={user} statsData={statsData} /></PortalLayout>
  );
}