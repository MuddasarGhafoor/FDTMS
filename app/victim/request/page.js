// app/victim/request/page.js
import PortalLayout from "@/components/PortalLayout";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { runQuery } from "@/lib/db";
import { redirect } from "next/navigation";
import ConfirmModal from "@/components/common/ConfirmModal";

async function getActiveRequests(userId) {
  const query = `
    SELECT 
      vn.id AS request_id,
      vn.request_date,
      vn.urgency_level,
      vn.status AS request_status,
      aa.status AS assignment_status,
      a.name AS aid_name,
      a.unit,
      nd.quantity
    FROM victimneed vn
    INNER JOIN needdetail nd ON vn.id = nd.victim_need_id
    INNER JOIN aid a ON nd.aid_id = a.id
    INNER JOIN victim v ON vn.victim_id = v.id
    LEFT JOIN aidassignment aa ON vn.id = aa.victim_need_id
    WHERE v.person_id = $1
      AND vn.status IN ('Pending', 'Assigned')
    ORDER BY vn.request_date DESC, a.name ASC
  `;

  const rows = await runQuery(query, [userId]);

  const grouped = {};

  for (const row of rows) {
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
        items: [],
      };
    }

    if (!grouped[rid].items.some(i => i.name === row.aid_name)) {
      grouped[rid].items.push({
        name: row.aid_name,
        unit: row.unit || 'unit(s)',
        quantity: row.quantity,
      });
    }
  }

  Object.values(grouped).forEach(req => {
    req.items.sort((a, b) => a.name.localeCompare(b.name));
  });

  return Object.values(grouped);
}

async function confirmReceipt(formData) {
  "use server";

  const user = await getCurrentUser();
  if (!user || user.role !== "victim") {
    throw new Error("Unauthorized");
  }

  const requestId = Number(formData.get("requestId"));
  if (!requestId) {
    throw new Error("Missing request ID");
  }

  try {
    const check = await runQuery(`
      SELECT 1 
      FROM victimneed vn
      INNER JOIN victim v ON vn.victim_id = v.id
      INNER JOIN aidassignment aa ON aa.victim_need_id = vn.id
      WHERE vn.id = $1 
        AND v.person_id = $2
        AND aa.status = 'PendingConfirmation'
    `, [requestId, user.id]);

    if (check.length === 0) {
      throw new Error("Request not found or not ready for confirmation");
    }

    await runQuery("BEGIN");

    await runQuery(
      `UPDATE aidassignment 
       SET status = 'Delivered' 
       WHERE victim_need_id = $1 
         AND status = 'PendingConfirmation'`,
      [requestId]
    );

    await runQuery(
      `UPDATE victimneed 
       SET status = 'Delivered' 
       WHERE id = $1`,
      [requestId]
    );

    await runQuery("COMMIT");

    redirect("/victim/request");
  } catch (error) {
    await runQuery("ROLLBACK").catch(() => { });
    console.error("Confirm receipt failed:", error);
    throw error;
  }
}

export default async function VictimActiveRequestsPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "victim") redirect("/login");

  const requests = await getActiveRequests(user.id);

  return (
    <PortalLayout>
      <div className="portal-container">
        <div className="page-header victim">
          <div className="page-header-top">
            <h1 className="page-title victim">Active Requests</h1>
            <Link href="/victim/request/new" className="button btn-page-link bg-victim">New Request</Link>
          </div>
          <p className="page-subtitle">Track requests that are pending, assigned, or awaiting your confirmation.</p>
        </div>

        {requests.length === 0 ? (
          <div className="empty-state">
            <p>You have no active requests right now.</p>
            <Link href="/victim/request/new" className="button bg-victim">Create a New Request</Link>
          </div>
        ) : (
          <div className="table-grid">
            {requests.map((req) => {
              const isPendingConfirmation = req.assignmentStatus === "PendingConfirmation";
              const status = req.requestStatus;
              let message = null;

              if (status === "Pending") message = "Waiting for staff assignment";
              if (status === "Assigned") message = "Assigned to a provider — delivery in progress";
              if (isPendingConfirmation) message = "Awaiting your confirmation";

              return (
                <div key={req.id} className="data-card">
                  <div className="data-card-header">
                    <div className="data-card-title">
                      <h3 className="data-title">{req.requestStatus}: </h3>
                      {message && (
                        <p className="data-description">{message}</p>
                      )}
                    </div>
                    <div className="data-aside">
                      <strong>{req.urgency} Urgency,</strong> {req.date}
                    </div>

                    {isPendingConfirmation && (
                      <form action={confirmReceipt}>
                        <input type="hidden" name="requestId" value={req.id} />
                        <ConfirmModal
                          role="victim"
                          triggerText="Confirm Receipt"
                          triggerClass="btn-success"
                          title="Confirm Delivery Received"
                          message="Have you physically received ALL items from the provider?"
                          confirmText="Yes, Received Everything"
                          cancelText="Not Yet"
                        />
                      </form>
                    )}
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