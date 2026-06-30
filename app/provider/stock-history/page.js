// app/provider/history/page.js
import PortalLayout from "@/components/PortalLayout";
import { getCurrentUser } from "@/lib/auth";
import { runQuery } from "@/lib/db";
import { redirect } from "next/navigation";

async function getStockHistory(userId) {
  const query = `
    SELECT 
      ast.id AS stock_id,
      ast.stock_date,
      a.name AS aid_name,
      a.unit,
      ad.quantity
    FROM aidstock ast
    INNER JOIN aiddetail ad ON ast.id = ad.stock_id
    INNER JOIN aid a ON ad.aid_id = a.id
    INNER JOIN provider pr ON ast.provider_id = pr.id
    INNER JOIN person p ON pr.person_id = p.id
    WHERE p.id = $1 AND p.role = 'Provider'
    ORDER BY ast.stock_date DESC, a.name ASC
  `;

  const rows = await runQuery(query, [userId]);

  const grouped = {};
  let grandTotal = 0;

  rows.forEach(row => {
    const sid = row.stock_id;
    if (!grouped[sid]) {
      grouped[sid] = {
        id: sid,
        dateTime: new Date(row.stock_date).toLocaleString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        }),
        items: [],
        totalQuantity: 0,
      };
    }
    grouped[sid].items.push({
      name: row.aid_name,
      unit: row.unit || 'unit(s)',
      quantity: row.quantity,
    });
    grouped[sid].totalQuantity += row.quantity;
    grandTotal += row.quantity;
  });

  return { submissions: Object.values(grouped), grandTotal };
}

export default async function StockHistoryPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "provider") redirect("/login");

  const { submissions, grandTotal } = await getStockHistory(user.id);

  return (
    <PortalLayout>
      <div className="portal-container">
        <div className="page-header provider">
          <div className="page-header-top">
            <h1 className="page-title provider">Stock Submission History</h1>
          </div>
          <p className="page-subtitle">Complete record of all stock you have submitted to the system</p>
        </div>

        <div className="total-stats bg-provider">
          <div className="stats-value">{grandTotal.toLocaleString()}</div>
          <div className="stats-label">Total Items Submitted Ever</div>
        </div>

        {submissions.length === 0 ? (
          <div className="empty-state">
            <p>No stock submissions recorded yet.</p>
          </div>
        ) : (
          <div className="table-grid">
            {submissions.map((sub) => (
              <div key={sub.id} className="data-card">
                <div className="data-card-header">
                  <div className="data-card-title">
                    <h3 className="data-title">Submission # {sub.id} </h3>
                    <p className="data-description">{sub.dateTime}</p>
                  </div>
                  <div className="data-aside">
                    <strong>{sub.totalQuantity.toLocaleString()}</strong> items
                  </div>
                </div>

                <div className="table-layout">
                  <table className="table">
                    <thead className="bg-provider">
                      <tr>
                        <th>Aid Item</th>
                        <th>Unit</th>
                        <th>Quantity Added</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sub.items.map((item, i) => (
                        <tr key={i}>
                          <td><strong>{item.name}</strong></td>
                          <td>{item.unit}</td>
                          <td>{item.quantity.toLocaleString()}</td>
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