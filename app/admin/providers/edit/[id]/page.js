// app/admin/providers/edit/[id]/page.js
import PortalLayout from "@/components/PortalLayout";
import Link from "next/link";
import { runQuery } from "@/lib/db";
import { redirect } from "next/navigation";
import ConfirmModal from "@/components/common/ConfirmModal";

async function getProvider(id) {
  const query = `
    SELECT 
      p.id,
      p.fname,
      p.lname,
      p.cnic,
      p.gender,
      p.username,
      p.phone,
      p.email,
      p.street,
      p.city,
      p.address AS person_address,
      p.createdat,
      pr.org_name,
      pr.org_type,
      pr.phone AS org_phone,
      pr.email AS org_email,
      pr.address AS org_address,
      pr.status AS provider_status
    FROM person p
    INNER JOIN provider pr ON p.id = pr.person_id
    WHERE p.id = $1 AND p.role = 'Provider'
  `;

  const results = await runQuery(query, [parseInt(id)]);
  return results[0] || null;
}

async function updateProviderStatus(formData) {
  "use server";

  const id = parseInt(formData.get("id"));
  const newStatus = formData.get("status");

  if (!["Pending", "Approved", "Rejected", "Inactive"].includes(newStatus)) {
    throw new Error("Invalid status");
  }

  await runQuery(`
    UPDATE provider
    SET status = $1
    WHERE person_id = $2
  `, [newStatus, id]);

  redirect("/admin/providers");
}

export default async function ProviderStatusPage({ params }) {
  const provider = await getProvider(params.id);

  if (!provider) {
    redirect("/admin/providers");
  }

  const personAddress = [provider.street, provider.city, provider.person_address]
    .filter(Boolean)
    .join(', ') || 'Not provided';

  return (
    <PortalLayout>
      <div className="portal-container">
        <div className="back-page">
          <Link href="/admin/providers" className="back-link">
            <i className="fa-solid fa-arrow-left"></i>
            Back to Providers List
          </Link>
        </div>
        <div className="page-header admin">
          <div className="page-header-top">
            <h1 className="page-title admin">Manage Provider</h1>
          </div>
        </div>

        <div className="profile-content">
          <div className="cards-row">

            <div className="profile-card">
              <div className="card-header"><h3>Contact Person Details</h3></div>
              <div className="card-body">
                <table className="info-table">
                  <tbody>
                    <tr>
                      <td className="table-label">Name</td>
                      <td className="table-value">{provider.fname} {provider.lname || ""}</td>
                    </tr>
                    <tr>
                      <td className="table-label">CNIC</td>
                      <td className="table-value">{provider.cnic}</td>
                    </tr>
                    <tr>
                      <td className="table-label">Gender</td>
                      <td className="table-value">{provider.gender}</td>
                    </tr>
                    <tr>
                      <td className="table-label">Phone</td>
                      <td className="table-value">{provider.phone || <span className="no-data">Not provided</span>}</td>
                    </tr>
                    <tr>
                      <td className="table-label">Email</td>
                      <td className="table-value">{provider.email || <span className="no-data">Not provided</span>}</td>
                    </tr>
                    <tr>
                      <td className="table-label">Address</td>
                      <td className="table-value">{personAddress || <span className="no-data">Not provided</span>}</td>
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
                      <td className="table-value">{provider.username}</td>
                    </tr>
                    <tr>
                      <td className="table-label">Member Since</td>
                      <td className="table-value">
                        {new Date(provider.createdat).toLocaleDateString('en-GB', {
                          day: '2-digit', month: 'long', year: 'numeric'
                        })}
                      </td>
                    </tr>
                    <tr>
                      <td className="table-label">Current Status</td>
                      <td className="table-value">{provider.provider_status || "Pending"}</td>
                    </tr>
                  </tbody>
                </table>
                <form action={updateProviderStatus}>
                  <input type="hidden" name="id" value={provider.id} />

                  <div className="input-wrapper" style={{ margin: "20px 20px 5px 20px" }}>
                    <select name="status" defaultValue={provider.provider_status || "Pending"}>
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
                      message={`Are you sure you want to change ${provider.org_name}'s status?`}
                      confirmText="Yes, Update"
                      cancelText="Cancel"
                    />
                  </div>
                </form>
              </div>
            </div>

            <div className="profile-card">
              <div className="card-header"><h3>Organization Details</h3></div>
              <div className="card-body">
                <table className="info-table">
                  <tbody>
                    <tr>
                      <td className="table-label">Name</td>
                      <td className="table-value">{provider.org_name}</td>
                    </tr>
                    <tr>
                      <td className="table-label">Type</td>
                      <td className="table-value">{provider.org_type}</td>
                    </tr>
                    <tr>
                      <td className="table-label">Phone</td>
                      <td className="table-value">{provider.org_phone || <span className="no-data">Not provided</span>}</td>
                    </tr>
                    <tr>
                      <td className="table-label">Email</td>
                      <td className="table-value">{provider.org_email || <span className="no-data">Not provided</span>}</td>
                    </tr>
                    <tr>
                      <td className="table-label">Address</td>
                      <td className="table-value">{provider.org_address || <span className="no-data">Not provided</span>}</td>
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