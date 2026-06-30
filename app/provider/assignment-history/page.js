// app/provider/assignment-history/page.js
import PortalLayout from "@/components/PortalLayout";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { runQuery } from "@/lib/db";
import { redirect } from "next/navigation";

async function getAllAssignments(userId) {
  const query = `
    SELECT 
      aa.id AS assignment_id,
      aa.status,
      aa.assigned_at,
      aa.delivered_at,
      vn.request_date,
      vn.urgency_level,
      CONCAT(p.fname, ' ', COALESCE(p.lname, '')) AS victim_name,
      p.cnic AS victim_cnic,
      a.name AS aid_name,
      a.unit,
      nd.quantity
    FROM aidassignment aa
    INNER JOIN victimneed vn ON aa.victim_need_id = vn.id
    INNER JOIN victim v ON vn.victim_id = v.id
    INNER JOIN person p ON v.person_id = p.id
    INNER JOIN needdetail nd ON vn.id = nd.victim_need_id
    INNER JOIN aid a ON nd.aid_id = a.id
    INNER JOIN provider pr ON aa.provider_id = pr.id
    WHERE pr.person_id = $1
    ORDER BY aa.assigned_at DESC, a.name ASC
  `;

  const rows = await runQuery(query, [userId]);

  const grouped = {};
  rows.forEach(row => {
    const key = row.assignment_id;
    if (!grouped[key]) {
      grouped[key] = {
        id: key,
        status: row.status,
        assignedDate: new Date(row.assigned_at).toLocaleDateString('en-GB', {
          day: '2-digit', month: 'long', year: 'numeric'
        }),
        deliveredDate: row.delivered_at
          ? new Date(row.delivered_at).toLocaleDateString('en-GB', {
            day: '2-digit', month: 'long', year: 'numeric'
          })
          : null,
        urgency: row.urgency_level || 'Medium',
        victimName: row.victim_name.trim(),
        victimCnic: row.victim_cnic,
        items: [],
      };
    }
    grouped[key].items.push({
      name: row.aid_name,
      unit: row.unit || 'unit(s)',
      quantity: row.quantity,
    });
  });

  return Object.values(grouped);
}

export default async function ProviderAssignmentHistoryPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "provider") redirect("/login");

  const history = await getAllAssignments(user.id);

  return (
    <PortalLayout>
      <div className="portal-container">
        <div className="page-header provider">
          <div className="page-header-top">
            <h1 className="page-title provider">Assignment History</h1>
          </div>
          <p className="page-subtitle">Complete record of all assignments you have handled.</p>
        </div>

        {history.length === 0 ? (
          <div className="empty-state">
            <p>No assignments yet.</p>
          </div>
        ) : (
          <div className="table-grid">
            {history.map((assign) => (
              <div key={assign.id} className="data-card">
                <div className="data-card-header">
                  <div className="data-card-title">
                    <h3 className="data-title">{assign.urgency} Urgency: </h3>
                    <p className="data-description">{assign.victimName} • {assign.victimCnic}</p>
                  </div>
                  <div className="data-aside">
                    <strong>{assign.status},</strong> {assign.assignedDate}
                  </div>
                </div>

                <div className="table-layout">
                  <table className="table">
                    <thead className="bg-provider">
                      <tr>
                        <th>Item</th>
                        <th>Quantity</th>
                        <th>Unit</th>
                      </tr>
                    </thead>
                    <tbody>
                      {assign.items.map((item, i) => (
                        <tr key={i}>
                          <td><strong>{item.name}</strong></td>
                          <td>{item.quantity}</td>
                          <td>{item.unit}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PortalLayout>
  );
}