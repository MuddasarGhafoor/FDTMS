// app/admin/staff/edit/[id]/page.js
import PortalLayout from "@/components/PortalLayout";
import Link from "next/link";
import { runQuery } from "@/lib/db";
import { redirect } from "next/navigation";
import ConfirmModal from "@/components/common/ConfirmModal";

async function fetchStaff(id) {
  const query = `
    SELECT 
      p.id, p.fname, p.lname, p.cnic, p.gender,
      p.phone, p.email, p.address, p.street, p.city, p.createdat,
      p.username,
      s.department,
      s.status
    FROM person p
    INNER JOIN staff s ON p.id = s.person_id
    WHERE p.id = $1 AND p.role = 'Staff'
  `;
  
  const results = await runQuery(query, [parseInt(id)]);
  return results[0] || null;
}

async function updateStaff(formData) {
  "use server";

  const id = parseInt(formData.get("id"));
  const phone = formData.get("phone")?.trim() || null;
  const email = formData.get("email")?.trim() || null;
  const address = formData.get("address")?.trim() || null;
  const street = formData.get("street")?.trim() || null;
  const city = formData.get("city")?.trim() || null;
  const status = formData.get("status");

  if (!["Active", "Inactive"].includes(status)) {
    throw new Error("Invalid status");
  }

  // Update Person table
  await runQuery(`
    UPDATE person
    SET phone = $1, 
        email = $2, 
        address = $3, 
        street = $4, 
        city = $5
    WHERE id = $6 AND role = 'Staff'
  `, [phone, email, address, street, city, id]);

  // Update Staff table
  await runQuery(`
    UPDATE staff
    SET status = $1
    WHERE person_id = $2
  `, [status, id]);

  redirect("/admin/staff");
}

export default async function EditStaffPage({ params }) {
  const staff = await fetchStaff(params.id);

  if (!staff) {
    redirect("/admin/staff");
  }

  const personAddress = [staff.street, staff.city, staff.address]
    .filter(Boolean)
    .join(', ') || 'Not provided';

  return (
    <PortalLayout>
      <div className="page-container">
        <div className="back-page">
          <Link href="/admin/staff" className="back-link">
            <i className="fa-solid fa-arrow-left"></i>
            Back to Staff List
          </Link>
        </div>
        <div className="page-header admin">
          <div className="page-header-top">
            <h1 className="page-title admin">Manage Staff</h1>
          </div>
        </div>

        <form action={updateStaff}>
          <input type="hidden" name="id" value={staff.id} />

          <div className="profile-content">
            <div className="cards-row">

              <div className="profile-card">
                <div className="card-header"><h3>Personal Details</h3></div>
                <div className="card-body">
                  <table className="info-table">
                    <tbody>
                      <tr>
                        <td className="table-label">Name</td>
                        <td className="table-value">{staff.fname} {staff.lname || ""}</td>
                      </tr>
                      <tr>
                        <td className="table-label">CNIC</td>
                        <td className="table-value">{staff.cnic}</td>
                      </tr>
                      <tr>
                        <td className="table-label">Gender</td>
                        <td className="table-value">{staff.gender}</td>
                      </tr>
                      <tr>
                        <td className="table-label">Department</td>
                        <td className="table-value">{staff.department}</td>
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
                        <td className="table-value">{staff.username}</td>
                      </tr>
                      <tr>
                        <td className="table-label">Member Since</td>
                        <td className="table-value">
                          {new Date(staff.createdat).toLocaleDateString('en-GB', {
                            day: '2-digit', month: 'long', year: 'numeric'
                          })}
                        </td>
                      </tr>
                      <tr>
                        <td className="table-label">Current Status</td>
                        <td className="table-value">{staff.status || "Active"}</td>
                      </tr>
                    </tbody>
                  </table>

                  <div className="input-wrapper" style={{ margin: "20px 20px 5px 20px" }}>
                    <select name="status" defaultValue={staff.status || "Active"}>
                      <option>Select status...</option>
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>

                  <div className="btn-assign">
                    <ConfirmModal
                      role="admin"
                      triggerText="Save Changes"
                      title="Confirm Update"
                      message={`Are you sure you want to update ${staff.fname}'s profile?`}
                      confirmText="Yes, Save"
                      cancelText="Cancel"
                    />
                  </div>
                </div>
              </div>

              <div className="profile-card">
                <div className="card-header"><h3>Additional Details</h3></div>
                <div className="table-layout center">
                  <table className="table">
                    <tbody>
                      <tr>
                        <td className="table-label">Phone</td>
                        <td className="table-value center">
                          <div className="input-wrapper">
                            <input
                              name="phone"
                              type="text"
                              defaultValue={staff.phone || ""}
                            />
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td className="table-label">Email</td>
                        <td className="table-value center">
                          <div className="input-wrapper">
                            <input
                              name="email"
                              type="email"
                              defaultValue={staff.email || ""}
                            />
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td className="table-label">Address</td>
                        <td className="table-value center">
                          <div className="input-wrapper">
                            <input
                              name="address"
                              type="text"
                              defaultValue={staff.address || ""}
                            />
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td className="table-label">Street</td>
                        <td className="table-value center">
                          <div className="input-wrapper">
                            <input
                              name="street"
                              type="text"
                              defaultValue={staff.street || ""}
                            />
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td className="table-label">City</td>
                        <td className="table-value center">
                          <div className="input-wrapper">
                            <input
                              name="city"
                              type="text"
                              defaultValue={staff.city || ""}
                            />
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          </div>
        </form>
      </div>
    </PortalLayout>
  );
}