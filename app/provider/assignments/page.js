// app/provider/assignments/page.js
import PortalLayout from "@/components/PortalLayout";
import { getCurrentUser } from "@/lib/auth";
import { runQuery } from "@/lib/db";
import { redirect } from "next/navigation";
import AssignmentActions from "./AssignmentActions";

async function getActiveAssignments(userId) {
  const query = `
    SELECT 
      aa.id AS assignment_id,
      aa.status AS assignment_status,
      aa.delivered_at,
      vn.id AS request_id,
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
      AND aa.status IN ('Assigned', 'PendingConfirmation')
    ORDER BY vn.request_date DESC, a.name ASC
  `;

  const rows = await runQuery(query, [userId]);

  const grouped = {};
  rows.forEach(row => {
    const key = row.assignment_id;
    if (!grouped[key]) {
      grouped[key] = {
        id: key,
        requestId: row.request_id,
        status: row.assignment_status,
        date: new Date(row.request_date).toLocaleDateString('en-GB', {
          day: '2-digit', month: 'long', year: 'numeric'
        }),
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

export default async function ProviderAssignmentsPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "provider") redirect("/login");

  const assignments = await getActiveAssignments(user.id);

  return (
    <PortalLayout>
      <div className="portal-container">
        <div className="page-header provider">
          <div className="page-header-top">
            <h1 className="page-title provider">Assigned Assignments</h1>
          </div>
          <p className="page-subtitle">Assignments that are in progress or awaiting victim confirmation.</p>
        </div>

        {assignments.length === 0 ? (
          <div className="empty-state">
            <p>No assigned assignments at the moment.</p>
          </div>
        ) : (
          <div className="table-grid">
            {assignments.map((assign) => {
              const isPendingConfirmation = assign.status === "PendingConfirmation";

              return (
                <div key={assign.id} className="data-card">
                  <div className="data-card-header">
                    <div className="data-card-title">
                      <h3 className="data-title">{assign.urgency} Urgency: </h3>
                      <p className="data-description">{assign.victimName} • {assign.victimCnic}</p>
                    </div>
                    {isPendingConfirmation && (
                      <div className="data-aside">
                        <strong>Confirmed delivery,</strong><br />Waiting victim confirmation.
                      </div>
                    )}

                    {assign.status === "Assigned" && (
                      <AssignmentActions
                        assignmentId={assign.id}
                        victimName={assign.victimName}
                        victimCnic={assign.victimCnic}
                      />
                    )}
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
              );
            })}
          </div>
        )}
      </div>
    </PortalLayout>
  );
}