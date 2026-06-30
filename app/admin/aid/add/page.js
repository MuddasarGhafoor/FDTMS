// app/admin/aid/add/page.js
import PortalLayout from "@/components/PortalLayout";
import Link from "next/link";
import { runQuery } from "@/lib/db";
import { redirect } from "next/navigation";
import ConfirmModal from "@/components/common/ConfirmModal";

async function addNewAid(formData) {
  "use server";

  const name = formData.get("name")?.trim();
  const unit = formData.get("unit")?.trim() || null;
  const description = formData.get("description")?.trim() || null;

  if (!name) {
    throw new Error("Aid name is required");
  }

  try {
    await runQuery(`
      INSERT INTO aid (name, unit, description)
      VALUES ($1, $2, $3)
    `, [name, unit, description]);

    redirect("/admin/aid");
  } catch (error) {
    if (error.code === '23505' || error.message?.includes("duplicate") || error.message?.includes("UNIQUE")) {
      throw new Error("An aid type with this name already exists.");
    }
    throw error;
  }
}

export default function AddAidPage() {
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
            <h1 className="page-title admin">Add New Aid Type</h1>
          </div>
        </div>

        <div className="table-grid">
          <form action={addNewAid}>
            <div className="data-card">
              <div className="profile-content">
                <div className="table-layout center">
                  <table className="table">
                    <tbody>
                      <tr>
                        <td className="table-label center">Aid Name</td>
                        <td className="table-value center">
                          <div className="input-wrapper">
                            <input
                              name="name"
                              type="text"
                              required
                              placeholder="Food Packet, Tent, Water Bottle"
                            />
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td className="table-label center">Unit (Optional)</td>
                        <td className="table-value center">
                          <div className="input-wrapper">
                            <input
                              name="unit"
                              type="text"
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
                  triggerText="Add Aid Type"
                  title="Confirm Addition"
                  message="Are you sure you want to add this new aid type to the system?"
                  confirmText="Yes, Add"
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