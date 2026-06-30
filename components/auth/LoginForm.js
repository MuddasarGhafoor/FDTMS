// components/auth/LoginForm.js
"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { getRoleColor, getRoleTitle } from '@/lib/utils';

export default function LoginForm({ role, title, redirectTo }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [users, setUsers] = useState([]);
  const [showPopup, setShowPopup] = useState(false);

  const inputRef = useRef(null);
  const popupRef = useRef(null);
  const router = useRouter();

  const roleMap = {
    victim: "Victim", provider: "Provider", admin: "Admin", staff: "Staff",
  };

  const dbRole = roleMap[role] || role;

  useEffect(() => {
    fetch(`/api/auth/users?role=${dbRole}`)
      .then(res => res.json())
      .then(data => setUsers(data.users || []))
      .catch(() => {});
  }, [dbRole]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (popupRef.current && !popupRef.current.contains(e.target) && 
          inputRef.current && !inputRef.current.contains(e.target)) {
        setShowPopup(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, role: dbRole }),
      });

      const data = await res.json();
      if (res.ok) {
        router.push(redirectTo);
        router.refresh();
      } else {
        setError(data.error || "Invalid credentials");
      }
    } catch {
      setError("Connection failed.");
    } finally {
      setLoading(false);
    }
  };

  const selectUser = (user) => {
    setUsername(user.username);
    setPassword(user.password);
    setShowPopup(false);
  };

  const roleColor = getRoleColor(role);
  const roleTitle = getRoleTitle(role);
  const showRegisterLink = ["victim", "provider"].includes(role);

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header" style={{ background: roleColor }}>
          <i className="fa-solid fa-shield-halved"></i>
          <h1>{title || `${roleTitle} • FDTMS`}</h1>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="login-form-group" style={{ position: "relative" }}>
            <div className="input-wrapper">
              <i className="fa-solid fa-user" style={{ color: roleColor }}></i>
              <input
                ref={inputRef}
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onFocus={() => setShowPopup(true)}
                required
                disabled={loading}
                placeholder="Username (click to select)"
              />
            </div>

{showPopup && (
  <div className="user-modal-overlay">
    <div ref={popupRef} className="user-modal">

      <div className="user-modal-header">
        <span>Select Account</span>

        <button
          type="button"
          className="user-close"
          onClick={() => setShowPopup(false)}
        >
          <i className="fa-solid fa-xmark"></i>
        </button>
      </div>

      <div className="user-list">
        {users.length ? (
          users.map((user) => (
            <button
              key={user.id}
              type="button"
              className="user-item"
              onClick={() => selectUser(user)}
            >
              <div className="user-info">
                <div className="user-name">
                  {user.fname} {user.lname}
                </div>

                <div className="user-username">
                  @{user.username}
                </div>
              </div>

              {user.status && (
                <span className={`status-pill ${user.status.toLowerCase()}`}>
                  {user.status}
                </span>
              )}
            </button>
          ))
        ) : (
          <div className="empty-state">
            No accounts available.
          </div>
        )}
      </div>

    </div>
  </div>
)}
          </div>

          <div className="login-form-group">
            <div className="input-wrapper">
              <i className="fa-solid fa-lock" style={{ color: roleColor }}></i>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
                placeholder="Password"
              />
            </div>
          </div>

          {error && (
            <div className="error-message">
              <i className="fa-solid fa-circle-exclamation"></i>
              <span>{error}</span>
            </div>
          )}

          <button type="submit" disabled={loading} className="button btn-login" style={{ background: roleColor }}>
            {loading ? "Signing in..." : `Sign In to ${roleTitle}`}
          </button>

          {showRegisterLink && (
            <div className="register-prompt">
              <p>Don't have an account?</p>
              <Link href={`/${role}/register`} className="register-link" style={{ color: roleColor }}>
                Create now
              </Link>
            </div>
          )}
        </form>

        <div className="login-footer">
          <Link href="/login" className="back-link">
            <i className="fa-solid fa-arrow-left"></i> Back to Portal Selection
          </Link>
        </div>
      </div>
    </div>
  );
}







// Original Code for the login page...


// components/auth/LoginForm.js
// "use client";

// import Link from "next/link";
// import { useState } from "react";
// import { useRouter, usePathname } from "next/navigation";
// import { getRoleColor, getRoleTitle } from '@/lib/utils';

// export default function LoginForm({ role, title, redirectTo }) {
//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");
//   const router = useRouter();

//   const roleMap = {
//     victim: "Victim",
//     provider: "Provider",
//     admin: "Admin",
//     staff: "Staff",
//   };

//   const dbRole = roleMap[role] || role;

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError("");
//     setLoading(true);

//     try {
//       const res = await fetch("/api/auth/login", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ username, password, role: dbRole }),
//       });

//       const data = await res.json();

//       if (res.ok) {
//         router.push(redirectTo);
//         router.refresh();
//       } else {
//         setError(data.error || "Invalid credentials");
//       }
//     } catch {
//       setError("Connection failed. Please try again.");
//     } finally {
//       setLoading(false);
//     }
//   };
  
//   const roleColor = getRoleColor(role);
//   const roleTitle = getRoleTitle(role);

//   const buttonText = loading
//     ? "Signing in..."
//     : `Sign In to ${roleTitle}`;

//   const showRegisterLink = ["victim", "provider"].includes(role);

//   return (
//     <div className="login-container">
//       <div className="login-card">
//         <div className="login-header"
//           style={{ background: roleColor }}
//         >
//           <i className="fa-solid fa-shield-halved"></i>
//           <h1>{title || `${roleTitle} • FDTMS`}</h1>
//         </div>

//         <form onSubmit={handleSubmit} className="login-form">
//           <div className="login-form-group">
//             <div className="input-wrapper">
//               <i className="fa-solid fa-user" style={{ color: roleColor }}></i>
//               <input
//                 type="text"
//                 value={username}
//                 onChange={(e) => setUsername(e.target.value)}
//                 required
//                 disabled={loading}
//                 placeholder="Username"
//               />
//             </div>
//           </div>

//           <div className="login-form-group">
//             <div className="input-wrapper">
//               <i className="fa-solid fa-lock" style={{ color: roleColor }}></i>
//               <input
//                 type="password"
//                 value={password}
//                 onChange={(e) => setPassword(e.target.value)}
//                 required
//                 disabled={loading}
//                 placeholder="Password"
//               />
//             </div>
//           </div>

//           {error && (
//             <div className="error-message">
//               <i className="fa-solid fa-circle-exclamation"></i>
//               <span>{error}</span>
//             </div>
//           )}

//           <button
//             type="submit"
//             disabled={loading}
//             className="button btn-login"
//             style={{
//               background: roleColor
//             }}
//           >
//             {loading ? (
//               <>
//                 <i className="fa-solid fa-spinner fa-spin"></i>
//                 <span>Signing In...</span>
//               </>
//             ) : (
//               <>
//                 <i className="fa-solid fa-right-to-bracket"></i>
//                 <span>{buttonText}</span>
//               </>
//             )}
//           </button>

//           {showRegisterLink && (
//             <div className="register-prompt">
//               <p>Don't have an account?</p>
//               <Link
//                 href={`/${role}/register`}
//                 className="register-link"
//                 style={{ color: roleColor }}
//               >
//                 Create now
//               </Link>
//             </div>
//           )}
//         </form>

//         <div className="login-footer">
//           <Link href="/login" className="back-link">
//             <i className="fa-solid fa-arrow-left"></i>
//             Back to Portal Selection
//           </Link>
//         </div>
//       </div>
//     </div>
//   );
// }