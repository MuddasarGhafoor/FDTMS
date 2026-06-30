// app/admin/aid/edit/[id]/page.js
import PortalLayout from "@/components/PortalLayout";
import Link from "next/link";
import { runQuery } from "@/lib/db";
import { redirect } from "next/navigation";
import ConfirmModal from "@/components/common/ConfirmModal";

async function getAid(id) {
  const query = `SELECT id, name, unit, description FROM aid WHERE id = $1`;
  const results = await runQuery(query, [parseInt(id)]);
  return results[0] || null;
}

async function updateAid(formData) {
  "use server";

  const id = parseInt(formData.get("id"));
  const unit = formData.get("unit")?.trim() || null;
  const description = formData.get("description")?.trim() || null;

  await runQuery(`
    UPDATE aid 
    SET unit = $1, description = $2 
    WHERE id = $3
  `, [unit, description, id]);

  redirect("/admin/aid");
}

export default async function EditAidPage({ params }) {
  const aid = await getAid(params.id);

  if (!aid) {
    redirect("/admin/aid");
  }

  return (
    <PortalLayout>
      <div className="portal-container">
        <div className="back-page">
          <Link href="/admin/aid" className="back-link">
            <i className="fa-solid fa-arrow-left"></i>
            Back to Aid page
          </Link>
        </div>
        <div className="page-header admin">
          <div className="page-header-top">
            <h1 className="page-title admin">Edit Aid Type</h1>
          </div>
        </div>

        <div className="table-grid">
          <form action={updateAid}>
            <input type="hidden" name="id" value={aid.id} />
            <div className="data-card">
              <div className="profile-content">
                <div className="table-layout center">
                  <table className="table">
                    <tbody>
                      <tr>
                        <td className="table-label center">Aid Name</td>
                        <td className="table-value center">{aid.name}</td>
                      </tr>
                      <tr>
                        <td className="table-label center">Unit (Optional)</td>
                        <td className="table-value center">
                          <div className="input-wrapper">
                            <input
                              name="unit"
                              type="text"
                              defaultValue={aid.unit || ""}
                              placeholder="Pack, Piece, Liter, Box"
                            />
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td className="table-label center">Description (optional)</td>
                        <td className="table-value center">
                          <div className="input-wrapper">
                            <textarea
                              name="description"
                              defaultValue={aid.description || ""}
                              placeholder="Brief description of what this aid item includes or its intended use..."
                            />
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="btn-assign">
                <ConfirmModal
                  role="admin"
                  triggerText="Save Changes"
                  title="Confirm Update"
                  message={`Are you sure you want to update the details for "${aid.name}"?`}
                  confirmText="Yes, Save"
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