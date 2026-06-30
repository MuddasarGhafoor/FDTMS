// app/victim/history/page.js
import PortalLayout from "@/components/PortalLayout";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { runQuery } from "@/lib/db";
import { redirect } from "next/navigation";

async function getAllRequests(userId) {
  const query = `
    SELECT 
      vn.id AS request_id,
      vn.request_date,
      vn.urgency_level,
      vn.status AS request_status,
      nd.aid_id,
      a.name AS aid_name,
      a.unit,
      nd.quantity
    FROM victimneed vn
    INNER JOIN needdetail nd ON vn.id = nd.victim_need_id
    INNER JOIN aid a ON nd.aid_id = a.id
    INNER JOIN victim v ON vn.victim_id = v.id
    WHERE v.person_id = $1
    ORDER BY vn.request_date DESC, a.name ASC
  `;

  const rows = await runQuery(query, [userId]);

  const grouped = {};
  rows.forEach(row => {
    const rid = row.request_id;
    if (!grouped[rid]) {
      grouped[rid] = {
        id: rid,
        date: new Date(row.request_date).toLocaleDateString('en-GB', {
          day: '2-digit', month: 'long', year: 'numeric'
        }),
        urgency: row.urgency_level || 'Medium',
        status: row.request_status,
        items: [],
      };
    }
    grouped[rid].items.push({
      name: row.aid_name,
      unit: row.unit || 'unit(s)',
      quantity: row.quantity,
    });
  });

  Object.values(grouped).forEach(req => {
    req.items.sort((a, b) => a.name.localeCompare(b.name));
  });

  return Object.values(grouped);
}

export default async function VictimHistoryPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "victim") redirect("/login");

  const history = await getAllRequests(user.id);

  return (
    <PortalLayout>
      <div className="portal-container">
        <div className="page-header victim">
          <div className="page-header-top">
            <h1 className="page-title victim">Request History</h1>
          </div>
          <p className="page-subtitle">Complete record of all your aid requests — pending, assigned, delivered, and cancelled.</p>
        </div>

        {history.length === 0 ? (
          <div className="empty-state">
            <p>You have not submitted any requests yet.</p>
          </div>
        ) : (
          <div className="table-grid">
            {history.map((req) => {
              const status = req.status;
              let message = null;

              if (status === "Pending") message = "Waiting for staff assignment";
              if (status === "Assigned") message = "Assigned to a provider — delivery in progress";
              if (status === "Delivered") message = "Aid delivered and confirmed";
              if (status === "Cancelled") message = "This request was cancelled by staff";

              return (
                <div key={req.id} className="data-card">
                  <div className="data-card-header">
                    <div className="data-card-title">
                      <h3 className="data-title">{status}: </h3>
                      {message && (
                        <p className="data-description">{message}</p>
                      )}
                    </div>
                    <div className="data-aside">
                      <strong>{req.urgency} Urgency,</strong> {req.date}
                    </div>
                  </div>

                  <div className="table-layout">
                    <table className="table">
                      <thead className="bg-victim">
                        <tr>
                          <th>Item</th>
                          <th>Quantity</th>
                          <th>Unit</th>
                        </tr>
                      </thead>
                      <tbody>
                        {req.items.map((item, i) => (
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
              );
            })}
          </div>
        )}
      </div>
    </PortalLayout>
  );
}