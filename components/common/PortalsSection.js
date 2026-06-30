// components/common/PortalsSection.js
import Link from "next/link";

export default function PortalsSection() {
  const portals = [
    {
      title: "Victim Portal",
      description: "Register, request aid, track status",
      icon: "fa-users",
      href: "/victim/login",
      color: "victim",
    },
    {
      title: "Provider Portal",
      description: "Update inventory, view assignments",
      icon: "fa-hands-helping",
      href: "/provider/login",
      color: "provider",
    },
    {
      title: "Staff Portal",
      description: "Verify requests, assign NGOs",
      icon: "fa-user-cog",
      href: "/staff/login",
      color: "staff",
    },
    {
      title: "Admin Portal",
      description: "Full control, analytics, reports",
      icon: "fa-shield-alt",
      href: "/admin/login",
      color: "admin",
    },
  ];

  return (
    <section className="portals-section">
      <div className="container">
        <h1 className="section-title">Portal User Categories</h1>
        <div className="portals-grid">
          {portals.map((portal) => (
            <div
              key={portal.href}
              className={`portal-card ${portal.color}`}
            >
              <i className={`fas ${portal.icon}`} aria-hidden="true"></i>
              <h1>{portal.title}</h1>
              <p>{portal.description}</p>
              <Link href={portal.href} className="btn-link">
                Enter Portal →
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}