// app/provider/assignments/AssignmentActions.js
"use client";

import ConfirmModal from "@/components/common/ConfirmModal";

export default function AssignmentActions({ assignmentId, victimName, victimCnic }) {
  async function handleAction(url) {
    const res = await fetch(url, {
      method: "POST",
      body: JSON.stringify({ assignmentId }),
      headers: { "Content-Type": "application/json" },
    });
    if (res.ok) {
      window.location.reload();
    } else {
      alert("Action failed. Please try again.");
    }
  }

  return (
    <div className="btn-assign">
      <ConfirmModal
        role="provider"
        triggerText="Confirm Delivery"
        title="Confirm You Have Delivered"
        message={`Have you physically delivered all items to ${victimName} (CNIC: ${victimCnic})?`}
        confirmText="Yes, Delivered"
        cancelText="Not Yet"
        onConfirm={() => handleAction("/api/provider/deliver")}
      />

      <ConfirmModal
        role="provider"
        triggerText="Cancel Assignment"
        triggerClass="btn-danger"
        title="Cancel Assignment"
        message="Cancel this assignment and return stock to inventory? Request will go back to pending."
        confirmText="Yes, Cancel"
        cancelText="No"
        danger
        onConfirm={() => handleAction("/api/provider/cancel")}
      />
    </div>
  );
}