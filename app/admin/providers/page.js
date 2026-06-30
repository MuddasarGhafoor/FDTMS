// app/admin/providers/page.js
import PortalLayout from "@/components/PortalLayout";
import Link from "next/link";
import { runQuery } from "@/lib/db";

async function fetchProviders() {
  const query = `
    SELECT 
      p.id,
      p.fname,
      p.lname,
      p.username,
      p.phone,
      p.email,
      pr.org_name,
      pr.org_type,
      pr.phone AS org_phone,
      pr.email AS org_email,
      pr.address AS org_address,
      pr.status AS provider_status,
      p.createdat
    FROM person p
    INNER JOIN provider pr ON p.id = pr.person_id
    WHERE p.role = 'Provider'
    ORDER BY 
      CASE pr.status 
        WHEN 'Pending' THEN 1
        WHEN 'Approved' THEN 2
        WHEN 'Inactive' THEN 3
        WHEN 'Rejected' THEN 4
        ELSE 5
      END,
      p.createdat DESC
  `;

  const results = await runQuery(query);

  return results.map(row => ({
    id: row.id,
    contactName: `${row.fname} ${row.lname || ''}`.trim(),
    username: row.username,
    contactPhone: row.phone || '-',
    contactEmail: row.email || '-',
    orgName: row.org_name || '-',
    orgType: row.org_type || '-',
    orgPhone: row.org_phone || '-',
    orgEmail: row.org_email || '-',
    orgAddress: row.org_address || '-',
    status: row.provider_status || 'Pending',
    createdAt: new Date(row.createdat).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    }),
  }));
}

export default async function ManageProvidersPage() {
  const providers = await fetchProviders();

  return (
    <PortalLayout>
      <div className="portal-container">
        <div className="page-header admin">
          <div className="page-header-top">
            <h1 className="page-title admin">Manage Providers</h1>
          </div>
          <p className="page-subtitle">Review and approve/reject aid provider organizations</p>
        </div>

        {providers.length === 0 ? (
          <div className="empty-state">
            <p>No providers registered yet.</p>
          </div>
        ) : (
          <div className="table-layout">
            <table className="table">
              <thead className="bg-admin">
                <tr>
                  <th>Contact Person</th>
                  {/* <th>Username</th> */}
                  {/* <th>Contact Phone</th> */}
                  {/* <th>Contact Email</th> */}
                  <th>Organization</th>
                  <th>Type</th>
                  <th>Org Phone</th>
                  <th>Org Email</th>
                  <th>Status</th>
                  <th>Registered</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {providers.map((prov) => (
                  <tr key={prov.id}>
                    <td><strong>{prov.contactName}</strong></td>
                    {/* <td>{prov.username}</td> */}
                    {/* <td>{prov.contactPhone}</td> */}
                    {/* <td>{prov.contactEmail}</td> */}
                    <td><strong>{prov.orgName}</strong></td>
                    <td>{prov.orgType}</td>
                    <td>{prov.orgPhone}</td>
                    <td>{prov.orgEmail}</td>
                    <td>{prov.status}</td>
                    <td>{prov.createdAt}</td>
                    <td>
                      <Link href={`/admin/providers/edit/${prov.id}`} className="button btn-action-link bg-admin">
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