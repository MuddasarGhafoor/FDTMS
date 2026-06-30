// app/staff/requests/assign/[id]/page.js
import PortalLayout from "@/components/PortalLayout";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { runQuery } from "@/lib/db";
import { redirect } from "next/navigation";
import ConfirmModal from "@/components/common/ConfirmModal";
import ProviderDetailsCard from "./ProviderDetailsCard";

async function getRequestDetails(requestId) {
  const query = `
    SELECT 
      vn.id AS request_id,
      vn.request_date,
      vn.urgency_level,
      v.family_members,
      v.damage_level,
      CONCAT(p.fname, ' ', COALESCE(p.lname, '')) AS victim_name,
      p.cnic,
      p.phone,
      p.email,
      p.address,
      p.street,
      p.city,
      nd.aid_id,
      a.name AS aid_name,
      a.unit,
      nd.quantity
    FROM victimneed vn
    INNER JOIN victim v ON vn.victim_id = v.id
    INNER JOIN person p ON v.person_id = p.id
    INNER JOIN needdetail nd ON vn.id = nd.victim_need_id
    INNER JOIN aid a ON nd.aid_id = a.id
    WHERE vn.id = $1 AND vn.status = 'Pending'
  `;

  const rows = await runQuery(query, [requestId]);
  if (rows.length === 0) return null;

  return {
    id: rows[0].request_id,
    urgency: rows[0].urgency_level,
    date: rows[0].request_date,
    victim: {
      name: rows[0].victim_name.trim(),
      cnic: rows[0].cnic,
      phone: rows[0].phone || "Not provided",
      email: rows[0].email || "Not provided",
      address: [rows[0].street, rows[0].city, rows[0].address]
        .filter(Boolean)
        .join(", ") || "Not provided",
      familyMembers: rows[0].family_members,
      damageLevel: rows[0].damage_level,
    },
    items: rows.map(r => ({
      aid_id: r.aid_id,
      name: r.aid_name,
      unit: r.unit,
      quantity: r.quantity,
    })),
  };
}

async function getEligibleProviders(requestId) {
  const query = `
    SELECT 
      pr.id,
      pr.org_name,
      pr.org_type
    FROM provider pr
    INNER JOIN inventory i ON i.provider_id = pr.id
    INNER JOIN needdetail nd ON nd.aid_id = i.aid_id
    WHERE pr.status = 'Approved'
      AND nd.victim_need_id = $1
    GROUP BY pr.id, pr.org_name, pr.org_type
    HAVING MIN(i.available_quantity - nd.quantity) >= 0
  `;

  return await runQuery(query, [requestId]);
}

async function assignAid(formData) {
  "use server";

  const user = await getCurrentUser();
  if (!user || user.role !== "staff") throw new Error("Unauthorized");

  const requestId = Number(formData.get("requestId"));
  const providerId = Number(formData.get("providerId"));

  const staffRes = await runQuery(
    `SELECT id FROM staff WHERE person_id = $1`, 
    [user.id]
  );
  const staffId = staffRes[0]?.id;
  if (!staffId) throw new Error("Staff not found");

  await runQuery(`
    INSERT INTO aidassignment (victim_need_id, provider_id, staff_id, status)
    VALUES ($1, $2, $3, 'Assigned')
  `, [requestId, providerId, staffId]);

  const items = await runQuery(`
    SELECT aid_id, quantity FROM needdetail WHERE victim_need_id = $1
  `, [requestId]);

  for (const item of items) {
    await runQuery(`
      UPDATE inventory
      SET available_quantity = available_quantity - $1,
          last_updated = CURRENT_TIMESTAMP
      WHERE provider_id = $2 AND aid_id = $3
    `, [item.quantity, providerId, item.aid_id]);
  }

  await runQuery(`
    UPDATE victimneed SET status = 'Assigned' WHERE id = $1
  `, [requestId]);

  redirect("/staff/requests");
}

async function cancelRequest(formData) {
  "use server";

  const user = await getCurrentUser();
  if (!user || user.role !== "staff") throw new Error("Unauthorized");

  const requestId = Number(formData.get("requestId"));

  await runQuery(`
    UPDATE victimneed SET status = 'Cancelled' WHERE id = $1 AND status = 'Pending'
  `, [requestId]);

  redirect("/staff/requests");
}

export default async function AssignRequestPage({ params }) {
  const user = await getCurrentUser();
  if (!user || user.role !== "staff") redirect("/login");

  const request = await getRequestDetails(Number(params.id));
  if (!request) redirect("/staff/requests");

  const providers = await getEligibleProviders(request.id);

  return (
    <PortalLayout>
      <div className="portal-container">
        <div className="back-page">
          <Link href="/staff/requests" className="back-link">
            <i className="fa-solid fa-arrow-left"></i>
            Back to Requests Page
          </Link>
        </div>
        <div className="page-header staff">
          <div className="page-header-top">
            <h1 className="page-title staff">Assign Aid - Request #{request.id}</h1>
          </div>
        </div>
        <div className="profile-content">
          <div className="cards-row">
            <div className="profile-card">
              <div className="card-header"><h3>Victim Details</h3></div>
              <div className="card-body">
                <table className="info-table">
                  <tbody>
                    <tr>
                      <td className="table-label">Name</td>
                      <td className="table-value">{request.victim.name}</td>
                    </tr>
                    <tr>
                      <td className="table-label">CNIC</td>
                      <td className="table-value">{request.victim.cnic}</td>
                    </tr>
                    <tr>
                      <td className="table-label">Address</td>
                      <td className="table-value">{request.victim.address}</td>
                    </tr>
                    <tr>
                      <td className="table-label">Members</td>
                      <td className="table-value">{request.victim.familyMembers}</td>
                    </tr>
                    <tr>
                      <td className="table-label">Damage</td>
                      <td className="table-value">{request.victim.damageLevel}</td>
                    </tr>
                    <tr>
                      <td className="table-label">Urgency</td>
                      <td className="table-value">{request.urgency}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="profile-card">
              <div className="card-header"><h3>Requested Items</h3></div>
              <div className="table-layout">
                <table className="table">
                  <tbody>
                    <tr>
                      <td><strong>Item</strong></td>
                      <td><strong>Quantity</strong></td>
                      <td><strong>Unit</strong></td>
                    </tr>
                  </tbody>
                  <tbody>
                    {request.items.map(item => (
                      <tr key={item.aid_id}>
                        <td>{item.name}</td>
                        <td>{item.quantity}</td>
                        <td>{item.unit}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {providers.length === 0 ? (
                  <div className="empty-state"><p>No provider has sufficient stock for all items.</p></div>
                ) : (
                  <div className="input-wrapper" style={{ margin: "20px 20px 5px 20px" }}>
                    <i className="fas fa-search"></i>
                    <select
                      name="providerId"
                      id="providerSelect"
                      form="assignAidForm"
                      required
                    >
                      <option value="">Select provider...</option>
                      {providers.map(p => (
                        <option
                          key={p.id}
                          value={p.id}
                          data-org-name={p.org_name}
                          data-org-type={p.org_type}
                        >
                          {p.org_name} ({p.org_type})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="btn-assign">
                <form id="assignAidForm" action={assignAid}>
                  <input type="hidden" name="requestId" value={request.id} />
                  <ConfirmModal
                    role="staff"
                    triggerText="Assign Aid"
                    title="Confirm Assignment"
                    message="Assign this request to the selected provider?"
                    confirmText="Yes, Assign"
                    cancelText="Cancel"
                    disabled={providers.length === 0}
                  />
                </form>

                <form action={cancelRequest}>
                  <input type="hidden" name="requestId" value={request.id} />
                  <ConfirmModal
                    role="staff"
                    triggerText="Cancel Request"
                    triggerClass="btn-danger"
                    title="Cancel Request"
                    message="This action cannot be undone."
                    confirmText="Yes, Cancel"
                    cancelText="No"
                    danger
                  />
                </form>
              </div>
            </div>

            <ProviderDetailsCard requestId={request.id} />
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}