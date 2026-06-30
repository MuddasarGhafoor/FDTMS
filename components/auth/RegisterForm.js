// components/auth/RegisterForm.js
"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { getRoleColor } from '@/lib/utils';

export default function RegisterForm({
  role,
  apiEndpoint = "/api/auth/register",
  successRedirect,
  isPortalAdd = false
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showDemoPopup, setShowDemoPopup] = useState(false);

  const [formData, setFormData] = useState({
    //  Personal
    fName: "",
    lName: "",
    CNIC: "",
    gender: "",
    phone: "",
    email: "",
    address: "",
    street: "",
    city: "",
    username: "",
    password: "",
    confirmPassword: "",
    // Victim
    family_members: "",
    damage_level: "",
    // Provider
    org_name: "",
    org_type: "",
    org_phone: "",
    org_email: "",
    org_address: "",
    // Staff
    department: "",
  });

  const isVictim = role === "victim";
  const isProvider = role === "provider";
  const isStaff = role === "staff";

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    // Password match (skip in portal add for convenience)
    if (!isPortalAdd && formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    // Password characters check
    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters long");
      setLoading(false);
      return;
    }

    // Role-specific validation
    if (isVictim && (!formData.family_members || !formData.damage_level)) {
      setError("Victim details are required");
      setLoading(false);
      return;
    }
    if (isProvider && (!formData.org_name || !formData.org_type)) {
      setError("Organization details are required");
      setLoading(false);
      return;
    }
    if (isStaff && !formData.department) {
      setError("Department is required");
      setLoading(false);
      return;
    }

    // Main logic for registration...
    // try {
    //   const res = await fetch(apiEndpoint, {
    //     method: "POST",
    //     headers: { "Content-Type": "application/json" },
    //     body: JSON.stringify({ ...formData, role }),
    //   });

    //   const data = await res.json();

    //   if (res.ok) {
    //     setSuccess(data.message || "Registration successful!");
    //     const redirectPath = successRedirect || `/${role}/login`;
    //     setTimeout(() => router.push(redirectPath), 2000);
    //   } else {
    //     setError(data.error || "Operation failed");
    //   }
    // } catch (err) {
    //   setError("Connection failed. Please try again.");
    // } finally {
    //   setLoading(false);
    // }

    // Demo Logic...
    setLoading(false);
    setShowDemoPopup(true);
  };

  const getTitle = () => {
    switch (role) {
      case "victim": return "Victim";
      case "provider": return "Provider";
      case "staff": return "Staff Member";
      default: return "User";
    }
  };


  const showConfirmPassword = !isPortalAdd;
  const buttonText = isPortalAdd ? `Add ${getTitle()}` : "Create Account";
  const headerText = isPortalAdd ? `Add New ${getTitle()}` : `Register as ${getTitle()}`;
  const backHref = successRedirect || (isPortalAdd ? `/` : `/${role}/login`);
  const roleColor = getRoleColor(role, isPortalAdd);

  return (
    <div className="register-container" style={isPortalAdd ? { margin: "-25px", background: "var(--light-grey)" } : {}}>
      <div className="register-card">
        <div className="register-header" style={{ background: roleColor }}>
          <i className="fa-solid fa-user-plus"></i>
          <h1>{headerText}</h1>
        </div>

        <form onSubmit={handleSubmit} className="register-form">
          {/* Personal Details Section */}
          <div className="form-section">
            <div className="section-header">
              <i className="fa-solid fa-user" style={{ color: roleColor }}></i>
              <h3>Personal Details</h3>
            </div>

            <div className="register-form-grid">
              <div className="register-form-group">
                <div className="input-wrapper">
                  <i className="fa-solid fa-user" style={{ color: roleColor }}></i>
                  <input
                    name="fName"
                    value={formData.fName}
                    onChange={handleChange}
                    required
                    placeholder="First Name *"
                  />
                </div>
              </div>
              <div className="register-form-group">
                <div className="input-wrapper">
                  <i className="fa-solid fa-user" style={{ color: roleColor }}></i>
                  <input
                    name="lName"
                    value={formData.lName}
                    onChange={handleChange}
                    placeholder="Last Name"
                  />
                </div>
              </div>
              <div className="register-form-group">
                <div className="input-wrapper">
                  <i className="fa-solid fa-venus-mars" style={{ color: roleColor }}></i>
                  <select name="gender" value={formData.gender} onChange={handleChange} required>
                    <option value="">Gender *</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="register-form-grid">
              <div className="register-form-group">
                <div className="input-wrapper">
                  <i className="fa-solid fa-id-card" style={{ color: roleColor }}></i>
                  <input
                    name="CNIC"
                    placeholder="XXXXX-XXXXXXX-X *"
                    value={formData.CNIC}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              <div className="register-form-group">
                <div className="input-wrapper">
                  <i className="fa-solid fa-phone" style={{ color: roleColor }}></i>
                  <input
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Phone Number"
                  />
                </div>
              </div>
              <div className="register-form-group">
                <div className="input-wrapper">
                  <i className="fa-solid fa-envelope" style={{ color: roleColor }}></i>
                  <input
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Email Address"
                  />
                </div>
              </div>
            </div>

            <div className="register-form-grid">
              <div className="register-form-group">
                <div className="input-wrapper">
                  <i className="fa-solid fa-house" style={{ color: roleColor }}></i>
                  <input
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Address"
                  />
                </div>
              </div>
              <div className="register-form-group">
                <div className="input-wrapper">
                  <i className="fa-solid fa-road" style={{ color: roleColor }}></i>
                  <input
                    name="street"
                    value={formData.street}
                    onChange={handleChange}
                    placeholder="Street"
                  />
                </div>
              </div>
              <div className="register-form-group">
                <div className="input-wrapper">
                  <i className="fa-solid fa-city" style={{ color: roleColor }}></i>
                  <input
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="City"
                  />
                </div>
              </div>
            </div>

            <div className="register-form-grid">
              <div className="register-form-group">
                <div className="input-wrapper">
                  <i className="fa-solid fa-at" style={{ color: roleColor }}></i>
                  <input
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    required
                    placeholder="Username *"
                  />
                </div>
              </div>
              <div className="register-form-group">
                <div className="input-wrapper">
                  <i className="fa-solid fa-lock" style={{ color: roleColor }}></i>
                  <input
                    name="password"
                    type="password"
                    value={formData.password}
                    onChange={handleChange}
                    minLength="8"
                    placeholder="Password * (min. 8 characters)"
                    required
                  />
                </div>
              </div>
              {showConfirmPassword && (
                <div className="register-form-group">
                  <div className="input-wrapper">
                    <i className="fa-solid fa-lock" style={{ color: roleColor }}></i>
                    <input
                      name="confirmPassword"
                      type="password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                      placeholder="Confirm Password *"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Victim Fields */}
          {isVictim && (
            <div className="form-section">
              <div className="section-header">
                <i className="fa-solid fa-house-medical" style={{ color: roleColor }}></i>
                <h3>Victim Details</h3>
              </div>
              <div className="register-form-grid">
                <div className="register-form-group">
                  <div className="input-wrapper">
                    <i className="fa-solid fa-users" style={{ color: roleColor }}></i>
                    <input
                      name="family_members"
                      type="number"
                      min="1"
                      value={formData.family_members}
                      onChange={handleChange}
                      required
                      placeholder="Family Members *"
                    />
                  </div>
                </div>
                <div className="register-form-group">
                  <div className="input-wrapper">
                    <i className="fa-solid fa-triangle-exclamation" style={{ color: roleColor }}></i>
                    <select name="damage_level" value={formData.damage_level} onChange={handleChange} required>
                      <option value="">Damage Level *</option>
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Provider Fields */}
          {isProvider && (
            <div className="form-section">
              <div className="section-header">
                <i className="fa-solid fa-building" style={{ color: roleColor }}></i>
                <h3>Organization Details</h3>
              </div>
              <div className="register-form-grid">
                <div className="register-form-group full-width">
                  <div className="input-wrapper">
                    <i className="fa-solid fa-building" style={{ color: roleColor }}></i>
                    <input
                      name="org_name"
                      value={formData.org_name}
                      onChange={handleChange}
                      required
                      placeholder="Organization Name *"
                    />
                  </div>
                </div>
                <div className="register-form-group">
                  <div className="input-wrapper">
                    <i className="fa-solid fa-sitemap" style={{ color: roleColor }}></i>
                    <select name="org_type" value={formData.org_type} onChange={handleChange} required>
                      <option value="">Organization Type *</option>
                      <option value="Govt">Government</option>
                      <option value="Non-Govt">Non-Government</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="register-form-grid">
                <div className="register-form-group">
                  <div className="input-wrapper">
                    <i className="fa-solid fa-phone" style={{ color: roleColor }}></i>
                    <input
                      name="org_phone"
                      type="tel"
                      value={formData.org_phone}
                      onChange={handleChange}
                      placeholder="Organization Phone"
                    />
                  </div>
                </div>
                <div className="register-form-group">
                  <div className="input-wrapper">
                    <i className="fa-solid fa-envelope" style={{ color: roleColor }}></i>
                    <input
                      name="org_email"
                      type="email"
                      value={formData.org_email}
                      onChange={handleChange}
                      placeholder="Organization Email"
                    />
                  </div>
                </div>
                <div className="register-form-group">
                  <div className="input-wrapper">
                    <i className="fa-solid fa-location-dot" style={{ color: roleColor }}></i>
                    <input
                      name="org_address"
                      value={formData.org_address}
                      onChange={handleChange}
                      placeholder="Organization Address"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Staff Fields */}
          {isStaff && (
            <div className="form-section">
              <div className="section-header">
                <i className="fa-solid fa-briefcase" style={{ color: roleColor }}></i>
                <h3>Staff Details</h3>
              </div>
              <div className="register-form-grid">
                <div className="register-form-group full-width">
                  <div className="input-wrapper">
                    <i className="fa-solid fa-building-user" style={{ color: roleColor }}></i>
                    <select name="department" value={formData.department} onChange={handleChange} required>
                      <option value="">Select Department *</option>
                      <option value="Logistics">Logistics</option>
                      <option value="Medical Coordination">Medical Coordination</option>
                      <option value="Relief Operations">Relief Operations</option>
                      <option value="District Management">District Management</option>
                      <option value="Field Support">Field Support</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Messages */}
          {error && (
            <div className="error-message">
              <i className="fa-solid fa-circle-exclamation"></i>
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="success-message">
              <i className="fa-solid fa-circle-check"></i>
              <span>{success}</span>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="button btn-register"
            style={{
              background: roleColor
            }}
          >
            {loading ? (
              <>
                <i className="fa-solid fa-spinner fa-spin"></i>
                <span>Processing...</span>
              </>
            ) : (
              <>
                <i className="fa-solid fa-user-plus"></i>
                <span>{buttonText}</span>
              </>
            )}
          </button>
        </form>

        {/* Demo Popup */}
        {showDemoPopup && (
          <div className="demo-overlay">
            <div className="demo-popup">
              {/* Close Icon - Top Right */}
              <span
                className="demo-close-icon"
                onClick={() => setShowDemoPopup(false)}
              >
                ✕
              </span>

              <div className="demo-icon">🚫</div>
              <h3>Demo Project</h3>
              <p>
                This is a demonstration project.<br />
                Registration is disabled to manage database costs.
              </p>
              <p>
                For real implementation or more information,<br />
                please contact the author.
              </p>

              {/* Link Style */}
              <a
                href="https://nafeesa-mushtaq-portfolio-smoky.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="demo-main-link"
              >
                Contact Author →
              </a>

              <a
                href="https://muddasar-ali.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="demo-main-link"
              >
                Contact 2nd Author →
              </a>

            </div>
          </div>
        )}

        <div className="register-footer">
          <Link href={backHref} className="back-link">
            <i className="fa-solid fa-arrow-left"></i>
            {isPortalAdd ? 'Back to Dashboard' : 'Back to Login'}
          </Link>
        </div>
      </div>
    </div>
  );
}
