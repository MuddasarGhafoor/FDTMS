// components/layout/Sidebar.js
"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/lib/constants";
import { getRoleColor, getRoleTitle } from '@/lib/utils';
import LogoutModal from "../common/LogoutModal";

export default function Sidebar({ user }) {
  const pathname = usePathname();
  const [showLogout, setShowLogout] = useState(false);

  // Normalize role to lowercase for consistency
  const roleKey = user.role?.toLowerCase();
  const items = NAV_ITEMS[roleKey] || [];
  const roleColor = getRoleColor(user.role);
  const roleTitle = getRoleTitle(user.role);

  // Determine if user has restricted access
  const isRestricted =
    roleKey !== "admin" &&
    ((
      roleKey === "staff" && user.status === "Inactive"
    ) || (
        (roleKey === "provider" || roleKey === "victim") &&
        ["Pending", "Inactive", "Rejected"].includes(user.status)
      ));

  // Determine if a nav item is allowed for restricted users
  const isItemAllowed = (href) => {
    if (!isRestricted) return true;
    const pathEnd = href.split("/").pop();
    return pathEnd === "dashboard" || pathEnd === "profile";
  };

  // Get display status (for badge)
  const displayStatus = user.status;
  const statusClass = displayStatus?.toLowerCase() || "";

  return (
    <>
      <aside className="portal-sidebar">
        <div className="sidebar-header" style={{ background: roleColor }}>
          <div className="header-main">
            <div className="logo-section">
              <div className="logo-icon">
                <i className="fas fa-shield-alt"></i>
              </div>
              <div className="logo-text">
                <h2>FDTMS</h2>
                <p className="portal-subtitle">{roleTitle}</p>
              </div>
            </div>
            <div className="user-info">
              <i className="fas fa-user-circle"></i>
              {user.username}
            </div>
          </div>

          {/* Status indicator for restricted users */}
          {isRestricted && (
            <span className={`badge ${statusClass}`}>
              {displayStatus} - Limited Access
            </span>
          )}
        </div>

        <nav className="sidebar-nav">
          <ul>
            {items.map((item) => {
              const allowed = isItemAllowed(item.href);
              const isActive = pathname === item.href;

              return (
                <li key={item.href}>
                  <Link
                    href={allowed ? item.href : "#"}
                    className={
                      isActive && allowed
                        ? "active"
                        : allowed
                          ? ""
                          : "disabled"
                    }
                    style={isActive && allowed ? {
                      background: roleColor,
                      borderLeftColor: 'var(--white)'
                    } : {}}
                    onClick={(e) => {
                      if (!allowed) {
                        e.preventDefault();
                      }
                    }}
                    title={!allowed ? "Not available due to account status" : ""}
                  >
                    <i className={`fas ${item.icon}`}></i>
                    <span>{item.label}</span>
                    {!allowed && <i className="fas fa-lock lock-icon"></i>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <button
          onClick={() => setShowLogout(true)}
          className="button btn-logout"
          style={{ background: roleColor }}
        >
          <i className="fas fa-sign-out-alt"></i>
          <span>Logout</span>
        </button>
      </aside>

      <LogoutModal
        isOpen={showLogout}
        onClose={() => setShowLogout(false)}
        color={roleColor}
        onConfirm={async () => {
          await fetch("/api/auth/logout", { method: "POST" });
          window.location.href = "/login";
        }}
      />
    </>
  );
}