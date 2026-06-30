// app/admin/reports/page.js
import Link from "next/link";
import { redirect } from "next/navigation";
import { runQuery } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import PortalLayout from "@/components/PortalLayout";

async function getReportOptions() {
  const [staff, victims, providers] = await Promise.all([
    runQuery(`
      SELECT s.id, CONCAT(p.fname, ' ', COALESCE(p.lname, '')) AS name 
      FROM staff s 
      INNER JOIN person p ON s.person_id = p.id 
      ORDER BY p.fname
    `),
    runQuery(`
      SELECT v.id, CONCAT(p.fname, ' ', COALESCE(p.lname, '')) AS name 
      FROM victim v 
      INNER JOIN person p ON v.person_id = p.id 
      ORDER BY p.fname
    `),
    runQuery(`SELECT id, org_name AS name FROM provider ORDER BY org_name`),
  ]);

  return {
    staff: staff.map(s => ({ id: s.id, name: s.name.trim() || "Unnamed Staff" })),
    victims: victims.map(v => ({ id: v.id, name: v.name.trim() || "Unnamed Victim" })),
    providers: providers.map(p => ({ id: p.id, name: p.name || "Unnamed Provider" })),
  };
}

export default async function ReportsPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") redirect("/login");

  const options = await getReportOptions();

  const summaryReports = [
    { id: "all-staff", title: "All Staff Members", icon: "fa-users", desc: "Complete list with status & department" },
    { id: "all-victims", title: "All Victims", icon: "fa-user-friends", desc: "Victims by registration status" },
    { id: "all-providers", title: "All Providers", icon: "fa-building", desc: "Providers by approval status" },
    { id: "all-aid-types", title: "All Aid Types", icon: "fa-box-open", desc: "Full list with descriptions" },
    { id: "aid-distribution", title: "Aid Distribution Summary", icon: "fa-chart-pie", desc: "Total delivered quantity per aid type" },
    { id: "top-providers", title: "Top Performing Providers", icon: "fa-trophy", desc: "Providers ranked by aid delivered" },
    { id: "top-staff", title: "Top Performing Staff", icon: "fa-medal", desc: "Staff ranked by requests handled" },
    { id: "urgency-breakdown", title: "Requests by Urgency", icon: "fa-exclamation-triangle", desc: "High/Medium/Low priority breakdown" },
    { id: "damage-breakdown", title: "Victims by Damage Level", icon: "fa-home", desc: "Distribution by damage severity" },
    { id: "request-timeline", title: "Request Timeline", icon: "fa-calendar-alt", desc: "Daily/weekly request trends" },
  ];

  const individualReports = [
    { id: "staff-victims", title: "Staff → Registered Victims", icon: "fa-user-plus", list: options.staff },
    { id: "staff-requests", title: "Staff → Handled Requests", icon: "fa-file-alt", list: options.staff },
    { id: "victim-requests", title: "Victim → All Requests", icon: "fa-list-alt", list: options.victims },
    { id: "provider-stock", title: "Provider → Stock History", icon: "fa-warehouse", list: options.providers },
    { id: "provider-assignments", title: "Provider → Assignments", icon: "fa-truck", list: options.providers },
  ];

  return (
    <PortalLayout>
      <div className="portal-container">
        <div className="page-header admin">
          <div className="page-header-top">
            <h1 className="page-title admin">System Reports</h1>
          </div>
          <p className="page-subtitle">Generate detailed operational and analytical reports</p>
        </div>

        <div className="reports-wrapper">
          <section className="reports-section">
            <h2 className="reports-section-title">Summary Reports</h2>

            <div className="reports-grid">
              {summaryReports.map((report) => (
                <div key={report.id} className="report-card">
                  <div className="report-stat-icon">
                    <i className={`fas ${report.icon}`}></i>
                  </div>

                  <div className="report-stat-content">
                    <h3 className="report-stat-title">{report.title}</h3>
                    <p>{report.desc}</p>

                    <Link
                      href={`/admin/reports/summary/${report.id}`}
                      className="button btn-report"
                    >
                      Generate Report
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="reports-section">
            <h2 className="reports-section-title">Individual Reports</h2>

            <div className="reports-grid">
              {individualReports.map((report) => (
                <div key={report.id} className="report-card">
                  <div className="report-stat-icon">
                    <i className={`fas ${report.icon}`}></i>
                  </div>

                  <div className="report-stat-content">
                    <h3 className="report-stat-title">{report.title}</h3>
                    <p>Select {report.title.split("→")[0].trim().toLowerCase()} to generate report</p>

                    <form
                      action={`/admin/reports/individual/${report.id}`}
                      method="get"
                    >
                      <div className="input-wrapper">
                        <i className="fas fa-search"></i>
                        <select name="id" required>
                          <option value="">Choose {report.title.split("→")[0].trim()}...</option>
                          {report.list.map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <button
                        type="submit"
                        className="button btn-report"
                      >
                        Generate Report
                      </button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </PortalLayout>
  );
}