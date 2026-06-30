// app/admin/victims/page.js
import PortalLayout from "@/components/PortalLayout";
import Link from "next/link";
import { runQuery } from "@/lib/db";

async function fetchVictims() {
  const query = `
    SELECT 
      p.id,
      p.fname,
      p.lname,
      p.username,
      p.cnic,
      p.gender,
      p.email,
      p.phone,
      p.street,
      p.city,
      p.address,
      p.createdat,
      v.family_members,
      v.damage_level,
      v.registered_by,
      v.status AS victim_status
    FROM person p
    INNER JOIN victim v ON p.id = v.person_id
    WHERE p.role = 'Victim'
    ORDER BY p.createdat DESC
  `;

  const results = await runQuery(query, []);

  return results.map(row => ({
    id: row.id,
    name: `${row.fname} ${row.lname || ''}`.trim(),
    cnic: row.cnic,
    gender: row.gender,
    username: row.username,
    email: row.email || '-',
    phone: row.phone || '-',
    address: [row.street, row.city, row.address].filter(Boolean).join(', ') || '-',
    familyMembers: row.family_members || '-',
    damageLevel: row.damage_level || '-',
    registeredBy: row.registered_by === null ? 'Self-Registered' : 'Staff Member',
    status: row.victim_status || 'Pending',
    createdAt: new Date(row.createdat).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    }),
  }));
}

export default async function ManageVictimsPage() {
  const victims = await fetchVictims();

  return (
    <PortalLayout>
      <div className="portal-container">
        <div className="page-header admin">
          <div className="page-header-top">
            <h1 className="page-title admin">Manage Victims</h1>
          </div>
          <p className="page-subtitle">View victim details, Approve/Reject accounts, Change status</p>
        </div>

        {victims.length === 0 ? (
          <div className="empty-state">
            <p>No victims registered yet.</p>
          </div>
        ) : (
          <div className="table-layout">
            <table className="table">
              <thead className="bg-admin">
                <tr>
                  <th>Name</th>
                  <th>CNIC</th>
                  <th>Gender</th>
                  <th>Phone</th>
                  <th>Members</th>
                  <th>Damage Level</th>
                  <th>Registered By</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {victims.map((victim) => (
                  <tr key={victim.id}>
                    <td><strong>{victim.name}</strong></td>
                    <td>{victim.cnic}</td>
                    <td>{victim.gender}</td>
                    <td>{victim.phone}</td>
                    <td>{victim.familyMembers}</td>
                    <td>{victim.damageLevel}</td>
                    <td>{victim.registeredBy}</td>
                    <td>{victim.status}</td>
                    <td>{victim.createdAt}</td>
                    <td>
                      <Link href={`/admin/victims/edit/${victim.id}`} className="button btn-action-link bg-admin">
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