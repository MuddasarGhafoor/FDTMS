// components/PortalLayout.js
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import Sidebar from "./layout/Sidebar";

export default async function PortalLayout({ children }) {
  const user = await getCurrentUser();

  if (!user?.role) {
    redirect("/login");
  }

  return (
    <div className="portal-layout">
      <Sidebar user={user} />
      <main className="portal-content">
        {children}
      </main>
    </div>
  );
}