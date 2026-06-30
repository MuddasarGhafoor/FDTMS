// config/dashboard-stats.ts
export const VICTIM_STATS = [
  { key: 'total', icon: 'fa-file-alt', title: 'Total Requests' },
  { key: 'pending', icon: 'fa-clock', title: 'Pending' },
  { key: 'assigned', icon: 'fa-truck-loading', title: 'In Progress' },
  { key: 'delivered', icon: 'fa-check-circle', title: 'Delivered' },
  { key: 'cancelled', icon: 'fa-times-circle', title: 'Cancelled' },
];

export const STAFF_STATS = [
  { key: 'pending', icon: 'fa-exclamation-triangle', title: 'Pending Requests' },
  { key: 'assigned', icon: 'fa-truck-loading', title: 'In Progress' },
  { key: 'delivered', icon: 'fa-check-circle', title: 'Delivered' },
];

export const PROVIDER_STATS = [
  { key: 'activeAssignments', icon: 'fa-truck', title: 'Active Assignments' },
  { key: 'pendingConfirmation', icon: 'fa-clock', title: 'Awaiting Confirmation' },
  { key: 'totalDelivered', icon: 'fa-check-circle', title: 'Delivered' },
  { key: 'currentStock', icon: 'fa-warehouse', title: 'Current Stock' },
];

export const ADMIN_STATS = [
  { key: 'totalVictims', icon: 'fa-user-injured', title: 'Total Victims' },
  { key: 'pendingVictims', icon: 'fa-clock', title: 'Pending Victims' },
  { key: 'approvedVictims', icon: 'fa-check-circle', title: 'Approved Victims' },
  { key: 'totalProviders', icon: 'fa-building', title: 'Total Providers' },
  { key: 'pendingProviders', icon: 'fa-hourglass-half', title: 'Pending Providers' },
  { key: 'approvedProviders', icon: 'fa-building', title: 'Approved Providers' },
  { key: 'activeStaff', icon: 'fa-user-check', title: 'Active Staff' },
  { key: 'totalAidTypes', icon: 'fa-box-open', title: 'Aid Types' },
  { key: 'currentStockItems', icon: 'fa-warehouse', title: 'Current Stock' },
  { key: 'total', icon: 'fa-file-alt', title: 'Total Requests' },
  { key: 'pending', icon: 'fa-exclamation-triangle', title: 'Pending Requests' },
  { key: 'delivered', icon: 'fa-truck', title: 'Delivered Aid' },
];