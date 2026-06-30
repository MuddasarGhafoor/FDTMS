// app/staff/history/page.js
import PortalLayout from "@/components/PortalLayout";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { runQuery } from "@/lib/db";
import { redirect } from "next/navigation";

async function getStaffHistory(staffPersonId) {
  const query = `
    SELECT
      vn.id AS request_id,
      vn.request_date,
      vn.urgency_level,
      vn.status AS request_status,

      CONCAT(pvictim.fname, ' ', COALESCE(pvictim.lname, '')) AS victim_name,
      pvictim.cnic AS victim_cnic,

      pr.org_name AS provider_name,

      aa.status AS assignment_status,
      aa.assigned_at,
      aa.delivered_at,

      a.name AS aid_name,
      a.unit,
      nd.quantity

    FROM victimneed vn
    INNER JOIN victim v ON vn.victim_id = v.id
    INNER JOIN person pvictim ON v.person_id = pvictim.id

    LEFT JOIN aidassignment aa ON aa.victim_need_id = vn.id
    LEFT JOIN provider pr ON aa.provider_id = pr.id
    LEFT JOIN needdetail nd ON vn.id = nd.victim_need_id
    LEFT JOIN aid a ON nd.aid_id = a.id

    LEFT JOIN staff s ON aa.staff_id = s.id

    WHERE
      s.person_id = $1
      OR vn.status = 'Cancelled'

    ORDER BY vn.request_date DESC, a.name ASC
  `;

  const rows = await runQuery(query, [staffPersonId]);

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
        requestStatus: row.request_status,
        assignmentStatus: row.assignment_status || null,
        victimName: row.victim_name.trim(),
        victimCnic: row.victim_cnic,
        providerName: row.provider_name || null,
        assignedAt: row.assigned_at
          ? new Date(row.assigned_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })
          : null,
        deliveredAt: row.delivered_at
          ? new Date(row.delivered_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })
          : null,
        items: [],
      };
    }

    const existingItem = grouped[rid].items.find(i => i.name === row.aid_name);
    if (existingItem && row.aid_name) {
      existingItem.quantity += row.quantity;
    } else if (row.aid_name) {
      grouped[rid].items.push({
        name: row.aid_name,
        unit: row.unit || 'unit(s)',
        quantity: row.quantity,
      });
    }
  });

  Object.values(grouped).forEach(req => {
    req.items.sort((a, b) => a.name.localeCompare(b.name));
  });

  return Object.values(grouped);
}

export default async function StaffHistoryPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "staff") redirect("/login");

  const history = await getStaffHistory(user.id);

  return (
    <PortalLayout>
      <div className="portal-container">
        <div className="page-header staff">
          <div className="page-header-top">
            <h1 className="page-title staff">Request History</h1>
          </div>
          <p className="page-subtitle">All requests you have handled or that were cancelled in the system.</p>
        </div>

        {history.length === 0 ? (
          <div className="empty-state">
            <p>No history available yet.</p>
          </div>
        ) : (
          <div className="table-grid">
            {history.map((req) => {
              const requestStatus = req.requestStatus;
              const assignmentStatus = req.assignmentStatus;

              let message = null;

              if (requestStatus === "Delivered") message = "Aid delivered and confirmed";
              if (requestStatus === "Cancelled" && assignmentStatus !== "Cancelled") message = "This request was cancelled by staff";
              if (requestStatus === "Assigned" && assignmentStatus === "Assigned") message = "Assigned to provider — delivery in progress";
              if (assignmentStatus === "Cancelled") message = "Provider cancelled the assignment";
              if (assignmentStatus === "PendingConfirmation") message = "Waiting victim confirmation";

              return (
                <div key={req.id} className="data-card">
                  <div className="data-card-header">
                    <div className="data-card-title">
                      <h3 className="data-title">{req.victimName}: </h3>
                      <p className="data-description">{req.victimCnic}</p>
                    </div>
                    <div className="data-aside">
                      <strong>{req.urgency} Urgency, </strong>{req.date}
                    </div>
                  </div>

                  <div className="table-layout">
                    <table className="table">
                      <thead className="bg-staff">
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

                  <div className="data-card-header">
                    <div className="data-card-title">
                      <h3 className="data-title">{req.providerName || "Not assigned"}: </h3>
                      {req.assignedAt && <p className="data-description">{req.assignedAt}</p>}
                    </div>
                    <div className="data-aside">
                      {req.deliveredAt && <strong>{req.deliveredAt}, </strong>} {message}
                    </div>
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