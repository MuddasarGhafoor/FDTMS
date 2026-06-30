// app/admin/staff/page.js
import PortalLayout from "@/components/PortalLayout";
import Link from "next/link";
import { runQuery } from "@/lib/db";

async function fetchStaff() {
  const query = `
    SELECT 
      p.id,
      p.fname,
      p.lname,
      p.username,
      p.email,
      p.phone,
      p.street,
      p.city,
      p.address,
      p.createdat,
      s.department,
      s.status AS staff_status
    FROM person p
    INNER JOIN staff s ON p.id = s.person_id
    WHERE p.role = 'Staff'
    ORDER BY p.createdat DESC
  `;

  const results = await runQuery(query, []);

  return results.map(row => ({
    id: row.id,
    name: `${row.fname} ${row.lname || ''}`.trim(),
    username: row.username,
    email: row.email || '-',
    phone: row.phone || '-',
    address: [row.street, row.city, row.address].filter(Boolean).join(', ') || '-',
    department: row.department || '-',
    status: row.staff_status || 'Active',
    createdAt: new Date(row.createdat).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    }),
  }));
}

export default async function ManageStaffPage() {
  const staffList = await fetchStaff();

  return (
    <PortalLayout>
      <div className="portal-container">
        <div className="page-header admin">
          <div className="page-header-top">
            <h1 className="page-title admin">Manage Staff</h1>
            <Link href="/admin/add-staff" className="button btn-page-link bg-admin">Add New Staff</Link>
          </div>
          <p className="page-subtitle">Add, view and manage status of staff members</p>
        </div>

        {staffList.length === 0 ? (
          <div className="empty-state">
            <p>No staff members found.</p>
            <Link href="/admin/add-staff" className="button bg-admin">Add the first staff member</Link>
          </div>
        ) : (
          <div className="table-layout">
            <table className="table">
              <thead className="bg-admin">
                <tr>
                  <th>Name</th>
                  {/* <th>Username</th> */}
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {staffList.map((staff) => (
                  <tr key={staff.id}>
                    <td><strong>{staff.name}</strong></td>
                    {/* <td>{staff.username}</td> */}
                    <td>{staff.email}</td>
                    <td>{staff.phone}</td>
                    <td>{staff.address}</td>
                    <td>{staff.department}</td>
                    <td>{staff.status}</td>
                    <td>{staff.createdAt}</td>
                    <td>
                      <Link href={`/admin/staff/edit/${staff.id}`} className="button btn-action-link bg-admin">
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PortalLayout>
  );
}