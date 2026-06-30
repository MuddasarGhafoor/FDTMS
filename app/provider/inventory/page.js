// app/provider/inventory/page.js
import PortalLayout from "@/components/PortalLayout";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { runQuery } from "@/lib/db";
import { redirect } from "next/navigation";

async function getCurrentInventory(userId) {
  const query = `
    SELECT 
      i.aid_id,
      a.name,
      a.unit,
      i.available_quantity,
      i.last_updated
    FROM inventory i
    INNER JOIN aid a ON i.aid_id = a.id
    INNER JOIN provider pr ON i.provider_id = pr.id
    INNER JOIN person p ON pr.person_id = p.id
    WHERE p.id = $1 
      AND p.role = 'Provider'
      AND i.available_quantity > 0
    ORDER BY a.name ASC
  `;

  return await runQuery(query, [userId]);
}

export default async function ProviderInventoryPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "provider") redirect("/login");

  const inventory = await getCurrentInventory(user.id);

  const totalItems = inventory.reduce((sum, item) => sum + item.available_quantity, 0);

  return (
    <PortalLayout>
      <div className="portal-container">
        <div className="page-header provider">
          <div className="page-header-top">
            <h1 className="page-title provider">Current Inventory</h1>
            <Link href="/provider/inventory/add" className="button btn-page-link bg-provider">Add New Stock</Link>
          </div>
          <p className="page-subtitle">Current aid items available in your stock for distribution to victims</p>
        </div>

        <div className="total-stats bg-provider">
          <div className="stats-value">{totalItems.toLocaleString()}</div>
          <div className="stats-label">Total Items Available</div>
        </div>

        {inventory.length === 0 ? (
          <div className="empty-state">
            <p>You currently have no stock available.</p>
            <Link href="/provider/inventory/add" className="button bg-provider">
              Add Stock Now
            </Link>
          </div>
        ) : (
          <div className="table-layout">
            <table className="table">
              <thead className="bg-provider">
                <tr>
                  <th>Aid Item</th>
                  <th>Unit</th>
                  <th>Available Quantity</th>
                  <th>Last Updated</th>
                </tr>
              </thead>
              <tbody>
                {inventory.map((item) => (
                  <tr key={item.aid_id}>
                    <td><strong>{item.name}</strong></td>
                    <td>{item.unit || 'unit(s)'}</td>
                    <td><strong>{item.available_quantity.toLocaleString()}</strong></td>
                    <td>
                      {new Date(item.last_updated).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric'
                      })}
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