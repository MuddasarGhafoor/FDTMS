// app/staff/requests/assign/[id]/ProviderDetailsCard.js
"use client";

import { useState, useEffect } from "react";

export default function ProviderDetailsCard({ requestId }) {
  const [providerDetails, setProviderDetails] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const select = document.getElementById("providerSelect");
    if (!select) return;

    const handleChange = async () => {
      const providerId = select.value;
      if (!providerId) {
        setProviderDetails(null);
        return;
      }

      setLoading(true);

      const selectedOption = select.options[select.selectedIndex];
      const orgName = selectedOption.dataset.orgName;
      const orgType = selectedOption.dataset.orgType;

      try {
        const res = await fetch(
          `/api/staff/providers/inventory?providerId=${providerId}&requestId=${requestId}`
        );
        const inventory = await res.json();

        setProviderDetails({
          orgName,
          orgType,
          inventory,
        });
      } catch (err) {
        console.error("Failed to load inventory:", err);
        setProviderDetails(null);
      } finally {
        setLoading(false);
      }
    };

    handleChange();

    select.addEventListener("change", handleChange);
    return () => select.removeEventListener("change", handleChange);
  }, [requestId]);

  return (
    <div className="profile-card">
      <div className="card-header">
        <h3>Provider Details</h3>
      </div>
      <div className="card-body">
        {loading && (
          <div className="admin-notice">
            <p>Loading inventory...</p>
          </div>
        )}
        {!providerDetails && !loading && (
          <div className="admin-notice">
            <p>
              Select a provider to view their details and current stock.
            </p>
          </div>
        )}

        {providerDetails && !loading && (
          <>
            <table className="info-table">
              <tbody>
                <tr>
                  <td className="table-label">Name</td>
                  <td className="table-value">{providerDetails.orgName}</td>
                </tr>
                <tr>
                  <td className="table-label">Type</td>
                  <td className="table-value">{providerDetails.orgType}</td>
                </tr>
              </tbody>
            </table>
            <div className="table-layout">
              <table className="table">
                <tbody>
                  <tr>
                    <td><strong>Item</strong></td>
                    <td><strong>Quantity</strong></td>
                    <td><strong>Unit</strong></td>
                  </tr>
                </tbody>
                {providerDetails.inventory.length > 0 ? (
                  <tbody>
                    {providerDetails.inventory.map((item, idx) => (
                      <tr key={idx}>
                        <td>{item.aid_name}</td>
                        <td>{item.available_quantity}</td>
                        <td>{item.unit}</td>
                      </tr>
                    ))}
                  </tbody>
                ) : (
                  <div className="empty-state"><p>No stock information available.</p></div>
                )}
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}