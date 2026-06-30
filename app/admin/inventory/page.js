// app/admin/inventory/page.js
import PortalLayout from "@/components/PortalLayout";
import { runQuery } from "@/lib/db";

async function fetchCurrentInventory() {
  const query = `
    SELECT 
      a.id AS aid_id,
      a.name AS aid_name,
      a.unit AS aid_unit,
      a.description AS aid_description,
      pr.id AS provider_id,
      pr.org_name,
      pr.status AS provider_status,
      p.fname,
      p.lname,
      i.available_quantity,
      i.last_updated
    FROM inventory i
    INNER JOIN aid a ON i.aid_id = a.id
    INNER JOIN provider pr ON i.provider_id = pr.id
    INNER JOIN person p ON pr.person_id = p.id
    WHERE i.available_quantity > 0
      AND pr.status = 'Approved'
    ORDER BY a.name ASC, pr.org_name ASC, i.last_updated DESC
  `;

  const rows = await runQuery(query, []);

  const grouped = {};
  let grandTotal = 0;

  rows.forEach(row => {
    const key = row.aid_id;

    if (!grouped[key]) {
      grouped[key] = {
        aid_id: row.aid_id,
        aid_name: row.aid_name,
        unit: row.aid_unit || 'unit(s)',
        description: row.aid_description || 'No description available',
        providers: [],
        total_quantity: 0,
      };
    }

    grouped[key].providers.push({
      provider_id: row.provider_id,
      org_name: row.org_name,
      contact_person: `${row.fname} ${row.lname || ''}`.trim(),
      quantity: row.available_quantity,
      last_updated: row.last_updated,
    });

    grouped[key].total_quantity += row.available_quantity;
    grandTotal += row.available_quantity;
  });

  return {
    inventory: Object.values(grouped),
    grandTotal,
  };
}

export default async function InventoryPage() {
  const { inventory, grandTotal } = await fetchCurrentInventory();

  return (
    <PortalLayout>
      <div className="portal-container">
        <div className="page-header admin">
          <div className="page-header-top">
            <h1 className="page-title admin">Current Inventory Overview</h1>
          </div>
          <p className="page-subtitle">Real-time stock availability from approved providers</p>
        </div>

        <div className="total-stats bg-admin">
          <div className="stats-value">{grandTotal.toLocaleString()}</div>
          <div className="stats-label">Total Aid Items in Stock across all approved providers</div>
        </div>

        {inventory.length === 0 ? (
          <div className="empty-state">
            <p>No inventory currently available.</p>
            <p className="text-muted">Approved providers have not submitted stock yet.</p>
          </div>
        ) : (
          <div className="table-grid">
            {inventory.map((item) => (
              <div key={item.aid_id} className="data-card">
                <div className="data-card-header">
                  <div className="data-card-title">
                    <h3 className="data-title">{item.aid_name} - ({item.unit}):</h3>
                    {item.description && (
                      <p className="data-description">{item.description}</p>
                    )}
                  </div>
                  <div className="data-aside">
                    <strong>{item.total_quantity.toLocaleString()}</strong> Available
                  </div>
                </div>

                <div className="table-layout">
                  <table className="table">
                    <thead className="bg-admin">
                      <tr>
                        <th>Provider</th>
                        <th>Contact</th>
                        <th>Quantity</th>
                        <th>Last Updated</th>
                      </tr>
                    </thead>
                    <tbody>
                      {item.providers.map((prov, idx) => (
                        <tr key={idx}>
                          <td><strong>{prov.org_name}</strong></td>
                          <td>{prov.contact_person}</td>
                          <td><strong>{prov.quantity.toLocaleString()}</strong></td>
                          <td>
                            {new Date(prov.last_updated).toLocaleDateString('en-GB', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PortalLayout>
  );
}