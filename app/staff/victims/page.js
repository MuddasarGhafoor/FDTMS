// app/staff/victims/page.js
import PortalLayout from "@/components/PortalLayout";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { runQuery } from "@/lib/db";
import { redirect } from "next/navigation";

async function fetchStaffVictims(staffPersonId) {
  const query = `
    SELECT 
      p.id,
      p.fname,
      p.lname,
      p.cnic,
      p.username,
      p.email,
      p.phone,
      p.address,
      p.street,
      p.city,
      p.createdat,
      v.family_members,
      v.damage_level,
      v.status AS victim_status
    FROM victim v
    INNER JOIN person p ON v.person_id = p.id
    WHERE v.registered_by = $1
    ORDER BY p.createdat DESC
  `;

  const results = await runQuery(query, [staffPersonId]);

  const formatAddress = (street, city, address) =>
    [street, city, address].filter(Boolean).join(', ') || '-';

  return results.map(row => ({
    id: row.id,
    name: `${row.fname} ${row.lname || ''}`.trim(),
    cnic: row.cnic,
    username: row.username,
    email: row.email || '-',
    phone: row.phone || '-',
    address: formatAddress(row.street, row.city, row.address),
    familyMembers: row.family_members,
    damageLevel: row.damage_level,
    status: row.victim_status || 'Pending',
    registeredOn: new Date(row.createdat).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    }),
  }));
}

export default async function MyVictimsPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "staff") redirect("/login");

  const victims = await fetchStaffVictims(user.id);

  return (
    <PortalLayout>
      <div className="portal-container">
        <div className="page-header staff">
          <div className="page-header-top">
            <h1 className="page-title staff">My Registered Victims</h1>
            <Link href="/staff/add-victim" className="button btn-page-link bg-staff">Register New Victim</Link>
          </div>
          <p className="page-subtitle">All victims you have registered — with current status and full details</p>
        </div>

        {victims.length === 0 ? (
          <div className="empty-state">
            <p>You have not registered any victims yet.</p>
            <Link href="/staff/add-victim" className="button bg-staff">Register Your First Victim</Link>
          </div>
        ) : (
          <div className="table-layout">
            <table className="table">
              <thead className="bg-staff">
                <tr>
                  <th>Name</th>
                  <th>CNIC</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Members</th>
                  <th>Damage Level</th>
                  <th>Status</th>
                  <th>Registered On</th>
                </tr>
              </thead>
              <tbody>
                {victims.map((victim) => (
                  <tr key={victim.id}>
                    <td><strong>{victim.name}</strong></td>
                    <td>{victim.cnic}</td>
                    <td>{victim.email}</td>
                    <td>{victim.phone}</td>
                    <td>{victim.address}</td>
                    <td>{victim.familyMembers}</td>
                    <td>{victim.damageLevel}</td>
                    <td>{victim.status}</td>
                    <td>{victim.registeredOn}</td>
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