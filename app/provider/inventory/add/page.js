// app/provider/inventory/add/page.js
import PortalLayout from "@/components/PortalLayout";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { runQuery } from "@/lib/db";
import { redirect } from "next/navigation";
import ConfirmModal from "@/components/common/ConfirmModal";

async function addNewStock(formData) {
  "use server";

  const user = await getCurrentUser();
  if (!user || user.role !== "provider") throw new Error("Unauthorized");

  const items = [];
  for (let [key, value] of formData.entries()) {
    if (key.startsWith("aid_")) {
      const aidId = parseInt(key.split("_")[1]);
      const qty = parseInt(value);
      if (qty > 0) items.push({ aidId, qty });
    }
  }

  if (items.length === 0) throw new Error("Please enter quantity for at least one item");

  const provRes = await runQuery(
    `SELECT id FROM provider WHERE person_id = $1`, 
    [user.id]
  );
  const providerId = provRes[0]?.id;
  if (!providerId) throw new Error("Provider profile not found");

  const stockRes = await runQuery(`
    INSERT INTO aidstock (provider_id) 
    VALUES ($1)
    RETURNING id
  `, [providerId]);

  const stockId = stockRes[0].id;

  for (const item of items) {
    await runQuery(`
      INSERT INTO aiddetail (stock_id, aid_id, quantity)
      VALUES ($1, $2, $3)
    `, [stockId, item.aidId, item.qty]);

    const existing = await runQuery(`
      SELECT available_quantity FROM inventory 
      WHERE provider_id = $1 AND aid_id = $2
    `, [providerId, item.aidId]);

    if (existing.length > 0) {
      await runQuery(`
        UPDATE inventory 
        SET available_quantity = available_quantity + $1, 
            last_updated = CURRENT_TIMESTAMP
        WHERE provider_id = $2 AND aid_id = $3
      `, [item.qty, providerId, item.aidId]);
    } else {
      await runQuery(`
        INSERT INTO inventory (provider_id, aid_id, available_quantity, last_updated)
        VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
      `, [providerId, item.aidId, item.qty]);
    }
  }

  redirect("/provider/inventory");
}

async function getAidTypes() {
  return await runQuery(
    `SELECT id, name, unit FROM aid ORDER BY name ASC`, 
    []
  );
}

export default async function AddStockPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "provider") redirect("/login");

  const aidTypes = await getAidTypes();

  return (
    <PortalLayout>
      <div className="portal-container">
        <div className="back-page">
          <Link href="/provider/inventory" className="back-link">
            <i className="fa-solid fa-arrow-left"></i>
            Back to Inventory Page
          </Link>
        </div>
        <div className="page-header provider">
          <div className="page-header-top">
            <h1 className="page-title provider">Add New Stock</h1>
          </div>
          <p className="page-subtitle">Enter the quantity of each aid item you are adding to your inventory - Default: 0</p>
        </div>

        <div className="table-grid">
          <form action={addNewStock}>
            <div className="data-card">
              <div className="profile-content">
                {aidTypes.length === 0 ? (
                  <p className="status-message">No aid types defined. Contact admin.</p>
                ) : (
                  <div className="table-layout center">
                    <table className="table">
                      {aidTypes.map((aid) => (
                        <tbody key={aid.id}>
                          <tr>
                            <td className="table-label center"><strong>{aid.name}</strong></td>
                            <td className="table-label center">{aid.unit || ''}</td>
                            <td className="table-value center">
                              <div className="input-wrapper">
                                <input
                                  name={`aid_${aid.id}`}
                                  type="number"
                                  min="0"
                                  placeholder="0"
                                />
                              </div>
                            </td>
                          </tr>
                        </tbody>
                      ))}
                    </table>
                  </div>
                )}
              </div>

              <div className="btn-assign">
                <ConfirmModal
                  role="provider"
                  triggerText="Submit Stock"
                  title="Confirm Stock Submission"
                  message="Are you sure you want to add this stock to your inventory?"
                  confirmText="Yes, Submit"
                  cancelText="Cancel"
                />
              </div>
            </div>
          </form>
        </div>
      </div>
    </PortalLayout>
  );
}