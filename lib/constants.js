// lib/constants.js
export const NAV_ITEMS = {
  admin: [
    { href: "/admin/dashboard", label: "Dashboard", icon: "fa-tachometer-alt" },
    { href: "/admin/aid", label: "Aid Types", icon: "fa-box" },
    { href: "/admin/staff", label: "Staff", icon: "fa-users" },
    { href: "/admin/victims", label: "Victims", icon: "fa-user-friends" },
    { href: "/admin/providers", label: "Providers", icon: "fa-building" },
    { href: "/admin/inventory", label: "Inventory", icon: "fa-warehouse" },
    { href: "/admin/reports", label: "Reports", icon: "fa-chart-bar" },
    { href: "/admin/profile", label: "My Profile", icon: "fa-user" }, 
  ],

  staff: [
    { href: "/staff/dashboard", label: "Dashboard", icon: "fa-tachometer-alt" },
    { href: "/staff/requests", label: "Victim Requests", icon: "fa-file-alt" },
    { href: "/staff/history", label: "Requests History", icon: "fa-history" },
    { href: "/staff/victims", label: "Manage Victims", icon: "fa-users" },
    { href: "/staff/profile", label: "My Profile", icon: "fa-user" },
  ],

  victim: [
    { href: "/victim/dashboard", label: "Dashboard", icon: "fa-home" },
    { href: "/victim/request", label: "Aid Requests", icon: "fa-plus-circle" },
    { href: "/victim/history", label: "Request History", icon: "fa-history" },
    { href: "/victim/profile", label: "My Profile", icon: "fa-user" },
  ],

  provider: [
    { href: "/provider/dashboard", label: "Dashboard", icon: "fa-tachometer-alt" },
    { href: "/provider/inventory", label: "Inventory", icon: "fa-warehouse" },
    { href: "/provider/stock-history", label: "Stock History", icon: "fa-history" },
    { href: "/provider/assignments", label: "Assignments", icon: "fa-truck" },
    { href: "/provider/assignment-history", label: "Assignment History", icon: "fa-list-alt" },
    { href: "/provider/profile", label: "My Profile", icon: "fa-user" },
  ],
};
