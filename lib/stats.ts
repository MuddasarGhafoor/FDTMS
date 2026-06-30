// lib/stats.ts
import { runQuery } from "@/lib/db";

export type RequestStats = {
  total: number;
  pending: number;
  assigned: number;
  delivered: number;
  cancelled: number;
  pendingConfirmation?: number;
};

export type VictimStats = RequestStats;

export type ProviderStats = {
  activeAssignments: number;
  pendingConfirmation: number;
  totalDelivered: number;
  currentStock: number;
};

export type AdminStats = {
  totalVictims: number;
  pendingVictims: number;
  approvedVictims: number;
  totalProviders: number;
  pendingProviders: number;
  approvedProviders: number;
  totalStaff: number;
  activeStaff: number;
  totalAidTypes: number;
  currentStockItems: number;
} & RequestStats;

export async function getVictimRequestStats(victimId: string | number): Promise<VictimStats> {
  const res = await runQuery(`
    SELECT 
      COUNT(*) AS total,
      SUM(CASE WHEN status = 'Pending'     THEN 1 ELSE 0 END) AS pending,
      SUM(CASE WHEN status = 'Assigned'    THEN 1 ELSE 0 END) AS assigned,
      SUM(CASE WHEN status = 'Delivered'   THEN 1 ELSE 0 END) AS delivered,
      SUM(CASE WHEN status = 'Cancelled'   THEN 1 ELSE 0 END) AS cancelled
    FROM victimneed
    WHERE victim_id = $1
  `, [victimId]);

  const row = res[0] || {};
  
  return {
    total: Number(row.total) || 0,
    pending: Number(row.pending) || 0,
    assigned: Number(row.assigned) || 0,
    delivered: Number(row.delivered) || 0,
    cancelled: Number(row.cancelled) || 0,
  };
}

export async function getGlobalRequestStats(): Promise<RequestStats> {
  const res = await runQuery(`
    SELECT 
      COUNT(*) AS total,
      SUM(CASE WHEN status = 'Pending'     THEN 1 ELSE 0 END) AS pending,
      SUM(CASE WHEN status = 'Assigned'    THEN 1 ELSE 0 END) AS assigned,
      SUM(CASE WHEN status = 'Delivered'   THEN 1 ELSE 0 END) AS delivered,
      SUM(CASE WHEN status = 'Cancelled'   THEN 1 ELSE 0 END) AS cancelled
    FROM victimneed
  `);

  const row = res[0] || {};

  return {
    total: Number(row.total) || 0,
    pending: Number(row.pending) || 0,
    assigned: Number(row.assigned) || 0,
    delivered: Number(row.delivered) || 0,
    cancelled: Number(row.cancelled) || 0,
  };
}

export async function getProviderStats(providerId: string | number): Promise<ProviderStats> {
  const [assignments, stock] = await Promise.all([
    runQuery(`
      SELECT 
        SUM(CASE WHEN status = 'Assigned' THEN 1 ELSE 0 END) AS activeAssignments,
        SUM(CASE WHEN status = 'PendingConfirmation' THEN 1 ELSE 0 END) AS pendingConfirmation,
        SUM(CASE WHEN status = 'Delivered' THEN 1 ELSE 0 END) AS totalDelivered
      FROM aidassignment
      WHERE provider_id = $1
    `, [providerId]),

    runQuery(`
      SELECT SUM(available_quantity) AS currentStock
      FROM inventory
      WHERE provider_id = $1
    `, [providerId])
  ]);

  return {
    activeAssignments: Number(assignments[0]?.activeassignments) || 0,
    pendingConfirmation: Number(assignments[0]?.pendingconfirmation) || 0,
    totalDelivered: Number(assignments[0]?.totaldelivered) || 0,
    currentStock: Number(stock[0]?.currentstock) || 0,
  };
}

export async function getAdminStats(): Promise<AdminStats> {
  const [
    victims, 
    providers, 
    staff, 
    aidTypes, 
    stock, 
    requests
  ] = await Promise.all([
    runQuery(`
      SELECT 
        COUNT(*) AS total, 
        SUM(CASE WHEN status='Pending' THEN 1 ELSE 0 END) AS pending, 
        SUM(CASE WHEN status='Approved' THEN 1 ELSE 0 END) AS approved 
      FROM victim
    `),

    runQuery(`
      SELECT 
        COUNT(*) AS total, 
        SUM(CASE WHEN status='Pending' THEN 1 ELSE 0 END) AS pending, 
        SUM(CASE WHEN status='Approved' THEN 1 ELSE 0 END) AS approved 
      FROM provider
    `),

    runQuery(`
      SELECT 
        COUNT(*) AS total, 
        SUM(CASE WHEN status='Active' THEN 1 ELSE 0 END) AS active 
      FROM staff
    `),

    runQuery(`SELECT COUNT(*) AS total FROM aid`),

    runQuery(`SELECT SUM(available_quantity) AS currentstockitems FROM inventory`),

    getGlobalRequestStats(),
  ]);

  return {
    totalVictims: Number(victims[0]?.total) || 0,
    pendingVictims: Number(victims[0]?.pending) || 0,
    approvedVictims: Number(victims[0]?.approved) || 0,
    totalProviders: Number(providers[0]?.total) || 0,
    pendingProviders: Number(providers[0]?.pending) || 0,
    approvedProviders: Number(providers[0]?.approved) || 0,
    totalStaff: Number(staff[0]?.total) || 0,
    activeStaff: Number(staff[0]?.active) || 0,
    totalAidTypes: Number(aidTypes[0]?.total) || 0,
    currentStockItems: Number(stock[0]?.currentstockitems) || 0,
    ...requests,
  };
}