// app/admin/reports/individual/[type]/page.js
import PortalLayout from "@/components/PortalLayout";
import Link from "next/link";
import { runQuery } from "@/lib/db";
import { notFound, redirect } from "next/navigation";
import ExportButtons from "@/components/common/ExportButtons";

const reportConfig = {
  "staff-victims": {
    title: "Victims Registered by Staff",
    getQuery: (id) => `
      SELECT 
        CONCAT(p.fname, ' ', COALESCE(p.lname, '')) AS victim_name,
        p.cnic,
        v.family_members,
        v.damage_level,
        v.status,
        v.registered_by
      FROM victim v
      INNER JOIN person p ON v.person_id = p.id
      WHERE v.registered_by = (SELECT person_id FROM staff WHERE id = $1)
      ORDER BY p.fname
    `,
  },
  "staff-requests": {
    title: "Requests Handled by Staff",
    getQuery: (id) => `
      SELECT 
        vn.id AS request_id,
        vn.request_date,
        vn.urgency_level,
        vn.status AS request_status,
        CONCAT(pvictim.fname, ' ', COALESCE(pvictim.lname, '')) AS victim_name,
        pr.org_name AS provider_name,
        aa.status AS assignment_status
      FROM aidassignment aa
      INNER JOIN victimneed vn ON aa.victim_need_id = vn.id
      INNER JOIN victim v ON vn.victim_id = v.id
      INNER JOIN person pvictim ON v.person_id = pvictim.id
      LEFT JOIN provider pr ON aa.provider_id = pr.id
      WHERE aa.staff_id = $1
      ORDER BY vn.request_date DESC
    `,
  },
  "victim-requests": {
    title: "Requests by Victim",
    getQuery: (id) => `
      SELECT 
        vn.id AS request_id,
        vn.request_date,
        vn.urgency_level,
        vn.status,
        a.name AS aid_name,
        nd.quantity,
        a.unit
      FROM victimneed vn
      INNER JOIN needdetail nd ON vn.id = nd.victim_need_id
      INNER JOIN aid a ON nd.aid_id = a.id
      WHERE vn.victim_id = $1
      ORDER BY vn.request_date DESC, a.name
    `,
  },
  "provider-stock": {
    title: "Stock History by Provider",
    getQuery: (id) => `
      SELECT 
        ast.stock_date,
        a.name AS aid_name,
        ad.quantity,
        a.unit
      FROM aidstock ast
      INNER JOIN aiddetail ad ON ast.id = ad.stock_id
      INNER JOIN aid a ON ad.aid_id = a.id
      WHERE ast.provider_id = $1
      ORDER BY ast.stock_date DESC
    `,
  },
  "provider-assignments": {
    title: "Assignments for Provider",
    getQuery: (id) => `
      SELECT 
        aa.id AS assignment_id,
        vn.request_date,
        vn.urgency_level,
        vn.status AS request_status,
        CONCAT(p.fname, ' ', COALESCE(p.lname, '')) AS victim_name,
        aa.status AS assignment_status,
        aa.assigned_at,
        aa.delivered_at
      FROM aidassignment aa
      INNER JOIN victimneed vn ON aa.victim_need_id = vn.id
      INNER JOIN victim v ON vn.victim_id = v.id
      INNER JOIN person p ON v.person_id = p.id
      WHERE aa.provider_id = $1
      ORDER BY vn.request_date DESC
    `,
  },
};

function formatReportValue(val) {
  if (val === null || val === undefined) return "—";

  let date;
  if (val instanceof Date) {
    date = val;
  } else if (typeof val === "string") {
    date = new Date(val);
  }

  if (date && !isNaN(date.getTime())) {
    return date.toLocaleString("en-GB", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    });
  }

  return String(val);
}

export default async function IndividualReport({ params, searchParams }) {
  const { type } = params;
  const id = searchParams.id;

  if (!id || isNaN(id)) redirect("/admin/reports");

  const config = reportConfig[type];
  if (!config) notFound();

  const data = await runQuery(config.getQuery(id), [Number(id)]);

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
            filenameBase={`${type}-${id}`}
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
                      <td key={j}>{val === null ? "—" : formatReportValue(val)}</td>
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