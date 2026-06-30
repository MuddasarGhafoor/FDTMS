// app/victim/request/new/page.js
import PortalLayout from "@/components/PortalLayout";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { runQuery } from "@/lib/db";
import { redirect } from "next/navigation";
import ConfirmModal from "@/components/common/ConfirmModal";

async function createNewRequest(formData) {
  "use server";

  const user = await getCurrentUser();
  if (!user || user.role !== "victim") throw new Error("Unauthorized");

  const urgency = formData.get("urgency") || "Medium";
  const items = [];

  for (let [key, value] of formData.entries()) {
    if (key.startsWith("aid_")) {
      const aidId = parseInt(key.split("_")[1]);
      const qty = parseInt(value);
      if (qty > 0) items.push({ aidId, qty });
    }
  }

  if (items.length === 0) {
    const params = new URLSearchParams();
    params.set("error", "Please select at least one item with quantity > 0");

    for (let [key, value] of formData.entries()) {
      if (value !== "" && value !== "0") {
        params.set(key, value);
      }
    }

    redirect(`/victim/request/new?${params.toString()}`);
  }

  const victimRes = await runQuery(
    `SELECT id FROM victim WHERE person_id = $1`, 
    [user.id]
  );

  const victimId = victimRes[0]?.id;
  if (!victimId) throw new Error("Victim profile not found");

  const needRes = await runQuery(`
    INSERT INTO victimneed (victim_id, urgency_level, status, request_date)
    VALUES ($1, $2, 'Pending', CURRENT_TIMESTAMP)
    RETURNING id
  `, [victimId, urgency]);

  const needId = needRes[0].id;

  for (const item of items) {
    await runQuery(`
      INSERT INTO needdetail (victim_need_id, aid_id, quantity)
      VALUES ($1, $2, $3)
    `, [needId, item.aidId, item.qty]);
  }

  redirect("/victim/request");
}

async function getAidTypes() {
  return await runQuery(
    `SELECT id, name, unit FROM aid ORDER BY name ASC`, 
    []
  );
}

export default async function NewRequestPage({ searchParams }) {
  const user = await getCurrentUser();
  if (!user || user.role !== "victim") redirect("/login");

  const aidTypes = await getAidTypes();

  const error = searchParams.error || null;
  const prevUrgency = searchParams.urgency || "Medium";

  return (
    <PortalLayout>
      <div className="portal-container">
        <div className="back-page">
          <Link href="/victim/request" className="back-link">
            <i className="fa-solid fa-arrow-left"></i>
            Back to Requests Page
          </Link>
        </div>
        <div className="page-header victim">
          <div className="page-header-top">
            <h1 className="page-title victim">Request Aid</h1>
          </div>
          <p className="page-subtitle">Enter urgency level and choose the quantity of each aid item you need - Default: 0</p>
        </div>

        {error && (
          <div className="error-message">
            {decodeURIComponent(error)}
          </div>
        )}

        <div className="table-grid">
          <form action={createNewRequest}>
            <div className="data-card">
              <div className="profile-content">
                {aidTypes.length === 0 ? (
                  <p className="status-message">No aid types available. Contact admin.</p>
                ) : (
                  <div className="table-layout center">
                    <table className="table">
                      <tbody>
                        <tr>
                          <td className="table-label center">Urgency Level</td>
                          <td className="table-label center">
                            <div className="input-wrapper">
                              <select name="urgency" defaultValue={prevUrgency}>
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                              </select>
                            </div>
                          </td>
                        </tr>
                      </tbody>
                    </table>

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
                                  defaultValue={searchParams[`aid_${aid.id}`] || ""}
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
                  role="victim"
                  triggerText="Submit Request"
                  title="Submit Aid Request"
                  message="Are you sure you want to submit this request? You will not be able to edit it later."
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