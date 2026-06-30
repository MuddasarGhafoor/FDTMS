// app/admin/aid/page.js
import PortalLayout from "@/components/PortalLayout";
import Link from "next/link";
import { runQuery } from "@/lib/db";

async function fetchAidTypes() {
  const query = `
    SELECT id, name, unit, description
    FROM aid
    ORDER BY id ASC
  `;
  const results = await runQuery(query, []);

  return results.map(row => ({
    id: row.id,
    name: row.name,
    unit: row.unit || '-',
    description: row.description || '-',
  }));
}

export default async function ManageAidPage() {
  const aidList = await fetchAidTypes();

  return (
    <PortalLayout>
      <div className="portal-container">
        <div className="page-header admin">
          <div className="page-header-top">
            <h1 className="page-title admin">Aid Types Management</h1>
            <Link href="/admin/aid/add" className="button btn-page-link bg-admin">Add New Aid Type</Link>
          </div>
          <p className="page-subtitle">Define and manage aid items used in inventory, victim requests, and assignments</p>
        </div>

        {aidList.length === 0 ? (
          <div className="empty-state">
            <p>No aid types have been defined yet.</p>
            <Link href="/admin/aid/add" className="button bg-admin">
              Add the First Aid Type
            </Link>
          </div>
        ) : (
          <div className="table-layout">
            <table className="table">
              <thead className="bg-admin">
                <tr>
                  <th>ID</th>
                  <th>Aid Name</th>
                  <th>Unit</th>
                  <th>Description</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {aidList.map((aid) => (
                  <tr key={aid.id}>
                    <td>{aid.id}</td>
                    <td><strong>{aid.name}</strong></td>
                    <td>{aid.unit}</td>
                    <td>{aid.description}</td>
                    <td>
                      <Link href={`/admin/aid/edit/${aid.id}`} className="button btn-action-link bg-admin">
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