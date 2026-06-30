// app/admin/reports/summary/[type]/page.js
import PortalLayout from "@/components/PortalLayout";
import Link from "next/link";
import { runQuery } from "@/lib/db";
import { notFound } from "next/navigation";
import ExportButtons from "@/components/common/ExportButtons";

const reportConfig = {
  "all-staff": {
    title: "All Staff Members",
    query: `
      SELECT 
        CONCAT(p.fname, ' ', COALESCE(p.lname, '')) AS full_name,
        p.username AS username,
        p.phone AS phone,
        p.email AS email,
        s.department,
        s.status
      FROM staff s
      INNER JOIN person p ON s.person_id = p.id
      ORDER BY p.fname
    `
  },
  "all-victims": {
    title: "All Victims",
    query: `
      SELECT 
        CONCAT(p.fname, ' ', COALESCE(p.lname, '')) AS full_name,
        p.cnic,
        p.phone,
        v.family_members,
        v.damage_level,
        v.status
      FROM victim v
      INNER JOIN person p ON v.person_id = p.id
      ORDER BY p.fname
    `
  },
  "all-providers": {
    title: "All Providers",
    query: `
      SELECT 
        pr.org_name,
        pr.org_type,
        p.phone AS contact_phone,
        p.email AS contact_email,
        pr.status
      FROM provider pr
      INNER JOIN person p ON pr.person_id = p.id
      ORDER BY pr.org_name
    `
  },
  "all-aid-types": {
    title: "All Aid Types",
    query: `SELECT name, unit, COALESCE(description, 'No description') AS description FROM aid ORDER BY name`
  },

  "aid-distribution": {
    title: "Aid Distribution Summary",
    query: `
      SELECT 
        a.name AS aid_type,
        a.unit,
        SUM(nd.quantity) AS total_requested,
        SUM(CASE WHEN vn.status = 'Delivered' THEN nd.quantity ELSE 0 END) AS total_delivered
      FROM needdetail nd
      INNER JOIN aid a ON nd.aid_id = a.id
      INNER JOIN victimneed vn ON nd.victim_need_id = vn.id
      GROUP BY a.id, a.name, a.unit
      ORDER BY total_delivered DESC
    `
  },
  "top-providers": {
    title: "Top Performing Providers",
    query: `
      SELECT 
        pr.org_name AS provider,
        SUM(nd.quantity) AS total_items_delivered
      FROM aidassignment aa
      INNER JOIN victimneed vn ON aa.victim_need_id = vn.id AND vn.status = 'Delivered'
      INNER JOIN needdetail nd ON vn.id = nd.victim_need_id
      INNER JOIN provider pr ON aa.provider_id = pr.id
      GROUP BY pr.id, pr.org_name
      ORDER BY total_items_delivered DESC
      LIMIT 10
    `
  },
  "top-staff": {
    title: "Top Performing Staff",
    query: `
      SELECT 
        CONCAT(p.fname, ' ', COALESCE(p.lname, '')) AS staff_name,
        COUNT(aa.id) AS requests_handled
      FROM aidassignment aa
      INNER JOIN staff s ON aa.staff_id = s.id
      INNER JOIN person p ON s.person_id = p.id
      GROUP BY s.id, p.fname, p.lname
      ORDER BY requests_handled DESC
      LIMIT 10
    `
  },
  "urgency-breakdown": {
    title: "Requests by Urgency Level",
    query: `
      SELECT 
        urgency_level,
        COUNT(*) AS request_count
      FROM victimneed
      GROUP BY urgency_level
      ORDER BY 
        CASE urgency_level 
          WHEN 'High' THEN 1 
          WHEN 'Medium' THEN 2 
          WHEN 'Low' THEN 3 
        END
    `
  },
  "damage-breakdown": {
    title: "Victims by Damage Level",
    query: `
      SELECT 
        damage_level,
        COUNT(*) AS victim_count
      FROM victim
      GROUP BY damage_level
      ORDER BY 
        CASE damage_level 
          WHEN 'High' THEN 1 
          WHEN 'Medium' THEN 2 
          WHEN 'Low' THEN 3 
        END
    `
  },
  "request-timeline": {
    title: "Request Timeline (Last 30 Days)",
    query: `
      SELECT 
        DATE(request_date) AS request_date,
        COUNT(*) AS daily_requests
      FROM victimneed
      WHERE request_date >= CURRENT_DATE - INTERVAL '30 days'
      GROUP BY DATE(request_date)
      ORDER BY request_date DESC
    `
  },
};

export default async function SummaryReport({ params }) {
  const { type } = params;
  const config = reportConfig[type];

  if (!config) notFound();

  const data = await runQuery(config.query);

  return (
    <PortalLayout>
      <div className="portal-container">
        <div className="back-page">
          <Link href="/admin/reports" className="back-link">
            <i className="fa-solid fa-arrow-left"></i>
            Back to Reports Page
          </Link>
        </div>
        <div className="page-header admin">
          <div className="page-header-top">
            <h1 className="page-title admin">{config.title}</h1>
          </div>

          <ExportButtons
            data={data}
            filenameBase={`${type}-summary`}
            title={config.title}
          />
        </div>

        <div className="table-layout">
          <table className="table">
            <thead className="bg-admin">
              <tr>
                {data.length > 0 && Object.keys(data[0]).map(key => (
                  <th key={key}>{key.replace(/_/g, ' ')}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.length === 0 ? (
                <div className="empty-state">
                  <p>No data available.</p>
                </div>
              ) : (
                data.map((row, i) => (
                  <tr key={i}>
                    {Object.values(row).map((val, j) => (
                      <td key={j}>{val === null ? "—" : String(val)}</td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </PortalLayout>
  );
}