// app/staff/requests/page.js
import PortalLayout from "@/components/PortalLayout";
import Link from "next/link";
import { runQuery } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";

async function getPendingRequests() {
  const query = `
    SELECT 
      vn.id AS request_id,
      vn.request_date,
      vn.urgency_level,
      CONCAT(p.fname, ' ', COALESCE(p.lname, '')) AS victim_name,
      p.cnic AS victim_cnic,
      COUNT(nd.id) AS item_count
    FROM victimneed vn
    INNER JOIN needdetail nd ON vn.id = nd.victim_need_id
    INNER JOIN victim v ON vn.victim_id = v.id
    INNER JOIN person p ON v.person_id = p.id
    LEFT JOIN aidassignment aa ON vn.id = aa.victim_need_id 
      AND aa.status IN ('Assigned', 'PendingConfirmation')
    WHERE vn.status = 'Pending'
      AND aa.victim_need_id IS NULL
    GROUP BY vn.id, vn.request_date, vn.urgency_level, p.fname, p.lname, p.cnic
    ORDER BY 
      CASE vn.urgency_level 
        WHEN 'High' THEN 1 
        WHEN 'Medium' THEN 2 
        WHEN 'Low' THEN 3 
      END,
      vn.request_date ASC
  `;

  return await runQuery(query, []);
}

export default async function StaffRequestsPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "staff") redirect("/login");

  const requests = await getPendingRequests();

  return (
    <PortalLayout>
      <div className="portal-container">
        <div className="page-header staff">
          <div className="page-header-top">
            <h1 className="page-title staff">Victim's Pending Requests</h1>
          </div>
          <p className="page-subtitle">Assign providers to fulfill aid requests or cancel if invalid</p>
        </div>

        {requests.length === 0 ? (
          <div className="empty-state">
            <p>No pending requests at the moment.</p>
          </div>
        ) : (
          <div className="table-grid">
            <div className="table-layout">
              <table className="table">
                <thead className="bg-staff">
                  <tr>
                    <th>Request #</th>
                    <th>Urgency</th>
                    <th>Victim</th>
                    <th>CNIC</th>
                    <th>Items</th>
                    <th>Request Date</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((req) => (
                    <tr key={req.request_id}>
                      <td><strong>{req.request_id}</strong></td>
                      <td>{req.urgency_level}</td>
                      <td>{req.victim_name.trim()}</td>
                      <td>{req.victim_cnic}</td>
                      <td>{req.item_count}</td>
                      <td>
                        {new Date(req.request_date).toLocaleDateString('en-GB', {
                          day: '2-digit', month: 'long', year: 'numeric'
                        })}
                      </td>
                      <td>
                        <Link href={`/staff/requests/assign/${req.request_id}`} className="button btn-action-link bg-staff">
                          Assign Provider
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </PortalLayout>
  );
}