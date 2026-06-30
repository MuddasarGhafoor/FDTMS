// app/admin/victims/edit/[id]/page.js
import PortalLayout from "@/components/PortalLayout";
import Link from "next/link";
import { runQuery } from "@/lib/db";
import { redirect } from "next/navigation";
import ConfirmModal from "@/components/common/ConfirmModal";

async function getVictim(id) {
  const query = `
    SELECT 
      p.id, p.fname, p.lname, p.cnic, p.gender,
      p.phone, p.email, p.address, p.street, p.city,
      p.username, p.createdat,
      v.family_members,
      v.damage_level,
      v.registered_by,
      v.status AS victim_status
    FROM person p
    INNER JOIN victim v ON p.id = v.person_id
    WHERE p.id = $1 AND p.role = 'Victim'
  `;
  const results = await runQuery(query, [parseInt(id)]);
  return results[0] || null;
}

async function updateVictimStatus(formData) {
  "use server";

  const id = parseInt(formData.get("id"));
  const newStatus = formData.get("status");

  if (!["Pending", "Approved", "Rejected", "Inactive"].includes(newStatus)) {
    throw new Error("Invalid status");
  }

  await runQuery(`
    UPDATE victim
    SET status = $1
    WHERE person_id = $2
  `, [newStatus, id]);

  redirect("/admin/victims");
}

export default async function VictimStatusPage({ params }) {
  const victim = await getVictim(params.id);

  if (!victim) {
    redirect("/admin/victims");
  }

  const addressDisplay = [victim.street, victim.city, victim.address]
    .filter(Boolean)
    .join(', ') || 'Not provided';

  const registeredByText = victim.registered_by === null ? 'Self-Registered' : 'Staff Member';

  return (
    <PortalLayout>
      <div className="portal-container">
        <div className="back-page">
          <Link href="/admin/victims" className="back-link">
            <i className="fa-solid fa-arrow-left"></i>
            Back to Victims List
          </Link>
        </div>
        <div className="page-header admin">
          <div className="page-header-top">
            <h1 className="page-title admin">Manage Victim</h1>
          </div>
        </div>

        <div className="profile-content">
          <div className="cards-row">

            <div className="profile-card">
              <div className="card-header"><h3>Personal Details</h3></div>
              <div className="card-body">
                <table className="info-table">
                  <tbody>
                    <tr>
                      <td className="table-label">Name</td>
                      <td className="table-value">{victim.fname} {victim.lname || ""}</td>
                    </tr>
                    <tr>
                      <td className="table-label">CNIC</td>
                      <td className="table-value">{victim.cnic}</td>
                    </tr>
                    <tr>
                      <td className="table-label">Gender</td>
                      <td className="table-value">{victim.gender}</td>
                    </tr>
                    <tr>
                      <td className="table-label">Phone</td>
                      <td className="table-value">{victim.phone || <span className="no-data">Not provided</span>}</td>
                    </tr>
                    <tr>
                      <td className="table-label">Email</td>
                      <td className="table-value">{victim.email || <span className="no-data">Not provided</span>}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="profile-card">
              <div className="card-header"><h3>Other Details</h3></div>
              <div className="card-body">
                <table className="info-table">
                  <tbody>
                    <tr>
                      <td className="table-label">Username</td>
                      <td className="table-value">{victim.username}</td>
                    </tr>
                    <tr>
                      <td className="table-label">Member Since</td>
                      <td className="table-value">
                        {new Date(victim.createdat).toLocaleDateString('en-GB', {
                          day: '2-digit', month: 'long', year: 'numeric'
                        })}
                      </td>
                    </tr>
                    <tr>
                      <td className="table-label">Current Status</td>
                      <td className="table-value">{victim.victim_status || "Pending"}</td>
                    </tr>
                  </tbody>
                </table>
                <form action={updateVictimStatus}>
                  <input type="hidden" name="id" value={victim.id} />

                  <div className="input-wrapper" style={{ margin: "20px 20px 5px 20px" }}>
                    <select name="status" defaultValue={victim.victim_status || "Pending"}>
                      <option>Select status...</option>
                      <option value="Approved">Approved</option>
                      <option value="Rejected">Rejected</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>

                  <div className="btn-assign">
                    <ConfirmModal
                      role="admin"
                      triggerText="Update Status"
                      title="Confirm Status Change"
                      message={`Are you sure you want to change this victim's status to the selected value?`}
                      confirmText="Yes, Update"
                      cancelText="Cancel"
                    />
                  </div>
                </form>
              </div>
            </div>

            <div className="profile-card">
              <div className="card-header"><h3>Additional Details</h3></div>
              <div className="card-body">
                <table className="info-table">
                  <tbody>
                    <tr>
                      <td className="table-label">Address</td>
                      <td className="table-value">{addressDisplay || <span className="no-data">Not provided</span>}</td>
                    </tr>
                    <tr>
                      <td className="table-label">Family Members</td>
                      <td className="table-value">{victim.family_members || <span className="no-data">Not provided</span>}</td>
                    </tr>
                    <tr>
                      <td className="table-label">Damage Level</td>
                      <td className="table-value">{victim.damage_level || <span className="no-data">Not assessed</span>}</td>
                    </tr>
                    <tr>
                      <td className="table-label">Registered By</td>
                      <td className="table-value">{registeredByText}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}