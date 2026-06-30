// components/common/UserProfile.js
"use client";

import { getRoleColor, getStatusColor } from '@/lib/utils';

export default function UserProfile({ profile }) {
  if (!profile) {
    return <div className="error-message">Unable to load profile.</div>;
  }

  const { person, roleData } = profile;
  const isAdmin = person.Role === "Admin";
  const isStaff = person.Role === "Staff";
  const isProvider = person.Role === "Provider";
  const isVictim = person.Role === "Victim";

  const currentStatus = isAdmin ? "Active" : (roleData.status || "Pending");
  const roleColor = getRoleColor(person.Role?.toLowerCase());
  const roleStatusColor = getStatusColor(currentStatus.toLowerCase());

  const formatAddress = () => {
    const parts = [person.Address, person.Street, person.City].filter(Boolean);
    return parts.length > 0 ? parts.join(", ") : null;
  };

  const getRegisteredByText = () => {
    if (roleData.registered_by === null) return "Self-Registered";
    if (roleData.registered_by) return "Registered by Staff";
    return null;
  };

  return (
    <div className="portal-container">
      <div className="main-header" style={{ background: roleColor }}>
        <div className="header-content">
          <h1 className='header-title'>My Profile</h1>
          <div className="header-meta">
            <div className="user-badge">
              <p className="role-tag" style={{ background: roleColor }}>{person.fullName || person.Username} • {person.Role}</p>
            </div>
            <div className="info" style={{ background: roleStatusColor }}>
              <i className="fas fa-circle"></i>
              <span>{currentStatus}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="profile-content">
        <div className="cards-row">
          <div className="profile-card">
            <div className="card-header">
              <h3>Personal Identity</h3>
            </div>
            <div className="card-body">
              <table className="info-table">
                <tbody>
                  <tr>
                    <td className="table-label">Full Name</td>
                    <td className="table-value">{person.fullName || "—"}</td>
                  </tr>
                  <tr>
                    <td className="table-label">Gender</td>
                    <td className="table-value">{person.Gender || "—"}</td>
                  </tr>
                  <tr>
                    <td className="table-label">Username</td>
                    <td className="table-value">{person.Username}</td>
                  </tr>
                  <tr>
                    <td className="table-label">Member Since</td>
                    <td className="table-value">
                      {new Date(person.CreatedAt).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric"
                      })}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="profile-card">
            <div className="card-header">
              <h3>Contact Information</h3>
            </div>
            <div className="card-body">
              <table className="info-table">
                <tbody>
                  <tr>
                    <td className="table-label">Phone</td>
                    <td className="table-value">
                      {person.Phone || <span className="no-data">Not provided</span>}
                    </td>
                  </tr>
                  <tr>
                    <td className="table-label">CNIC</td>
                    <td className="table-value">{person.CNIC}</td>
                  </tr>
                  <tr>
                    <td className="table-label">Email</td>
                    <td className="table-value">
                      {person.Email || <span className="no-data">Not provided</span>}
                    </td>
                  </tr>
                  <tr className="address-row">
                    <td className="table-label">Address</td>
                    <td className="table-value">
                      {formatAddress() || <span className="no-data">Not provided</span>}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="profile-card">
            <div className="card-header">
              <h3>{isProvider ? "Organization" : person.Role} Details</h3>
            </div>
            <div className="card-body">

              {isAdmin && (
                <div className="admin-notice">
                  <h4>Administrator</h4>
                  <p>You have full administrative privileges in the FDTMS system.</p>
                </div>
              )}

              {!isAdmin && (
                <table className="info-table">
                  <tbody>
                    {isStaff && (
                      <>
                        <tr>
                          <td className="table-label">Department</td>
                          <td className="table-value">
                            {roleData.department || <span className="no-data">Not specified</span>}
                          </td>
                        </tr>
                      </>
                    )}

                    {isProvider && (
                      <>
                        <tr>
                          <td className="table-label">Name</td>
                          <td className="table-value">{roleData.org_name || "—"}</td>
                        </tr>
                        <tr>
                          <td className="table-label">Type</td>
                          <td className="table-value capitalize">{roleData.org_type || "—"}</td>
                        </tr>
                        <tr>
                          <td className="table-label">Phone</td>
                          <td className="table-value">
                            {roleData.phone || <span className="no-data">Not provided</span>}
                          </td>
                        </tr>
                        <tr>
                          <td className="table-label">Email</td>
                          <td className="table-value">
                            {roleData.email || <span className="no-data">Not provided</span>}
                          </td>
                        </tr>
                        <tr className="address-row">
                          <td className="table-label">Address</td>
                          <td className="table-value">
                            {roleData.address || <span className="no-data">Not provided</span>}
                          </td>
                        </tr>
                      </>
                    )}

                    {isVictim && (
                      <>
                        <tr>
                          <td className="table-label">Family Members</td>
                          <td className="table-value">{roleData.family_members || "—"}</td>
                        </tr>
                        <tr>
                          <td className="table-label">Damage Level</td>
                          <td className="table-value">{roleData.damage_level || "Not assessed"}</td>
                        </tr>
                        <tr>
                          <td className="table-label">Registration Type</td>
                          <td className="table-value">
                            {getRegisteredByText() || <span className="no-data">Unknown</span>}
                          </td>
                        </tr>
                      </>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
