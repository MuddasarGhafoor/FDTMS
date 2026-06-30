// lib/utils.ts

export function getRoleColor(
  role?: string | null,
  isPortalAdd: boolean = false
): string {
  const colors = {
    admin: 'var(--admin)',
    staff: 'var(--staff)',
    victim: 'var(--victim)',
    provider: 'var(--provider)',
  } as const;

  const portalColors = {
    staff: 'var(--admin)',
    victim: 'var(--staff)',
  } as const;

  if (!role) return 'var(--primary)';

  const key = role.toLowerCase() as keyof typeof colors;

  if (isPortalAdd && key in portalColors) {
    return portalColors[key as keyof typeof portalColors];
  }

  return colors[key] ?? 'var(--primary)';
}

export function getRoleTitle(role?: string | null): string {
  const titles = {
    admin: "Admin Portal",
    staff: "Staff Portal",
    victim: "Victim Portal",
    provider: "Provider Portal",
  } as const;

  if (!role) return "Portal";

  const key = role.toLowerCase() as keyof typeof titles;
  return titles[key] ?? "Portal";
}

export function getStatusColor(status?: string | null): string {
  const colors = {
    approved: 'var(--approved)',
    active: 'var(--approved)',
    pending: 'var(--pending)',
    rejected: 'var(--rejected)',
    inactive: 'var(--inactive)',
  } as const;

  if (!status) return "var(--primary)";

  const key = status.toLowerCase() as keyof typeof colors;
  return colors[key] ?? "var(--primary)";
}