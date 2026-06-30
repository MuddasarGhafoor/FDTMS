// components/common/Dashboard.js
import { 
  VICTIM_STATS, 
  STAFF_STATS, 
  PROVIDER_STATS, 
  ADMIN_STATS 
} from "@/config/dashboard-stats";
import { getRoleColor } from '@/lib/utils';

export default function Dashboard({ user, statsData = {}, children }) {
  if (!user?.role) {
    return <div className="error-message">Unable to load dashboard.</div>;
  }

  const role = user.role.toLowerCase();
  const today = new Date().toLocaleDateString("en-US", { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  function getStatConfig(role) {
    switch (role) {
      case 'victim': return VICTIM_STATS;
      case 'provider': return PROVIDER_STATS;
      case 'staff': return STAFF_STATS;
      case 'admin': return ADMIN_STATS;
      default: return [];
    }
  }

  function getRoleInfo(role, user) {
    const name = user.fName || user.org_name || user.username || 'User';

    switch (role) {
      case 'victim':
        return {
          title: `Welcome back, ${name || 'User'}!`,
          subtitle: 'Track your aid requests • Confirm delivery when items are received',
          note: 'Important: Only click "Confirm Receipt" after you have physically received all items from the provider. Thank you for your cooperation.'
        };
      case 'provider':
        return {
          title: `Welcome, ${name || 'Provider'}!`,
          subtitle: 'Manage your aid contributions and track assignments',
          note: 'Access full portal features through the sidebar.'
        };
      case 'staff':
        return {
          title: `Welcome, ${name || 'Staff'}!`,
          subtitle: 'Manage victim aid requests efficiently',
          note: 'Access full portal features through the sidebar.'
        };
      case 'admin':
        return {
          title: 'Admin Dashboard',
          subtitle: 'System overview & management',
          note: 'Use sidebar to manage users, inventory, aids, and generate reports.'
        };
      default:
        return {
          title: 'Dashboard',
          subtitle: 'FDTMS Control Panel',
          note: 'Access the Portal through Sidebar.'
        };
    }
  }

  const themeColor = getRoleColor(role);
  const config = getStatConfig(role);
  const info = getRoleInfo(role, user);

  return (
    <div className="portal-container">
      <div className="main-header" style={{ background: themeColor }}>
        <div className="header-content">
          <h1 className="header-title">{info.title}</h1>
          <div className="header-meta">
            <div className="user-badge">
              <p className="role-tag" style={{ background: themeColor }}>{info.subtitle}</p>
            </div>
            <div className="info date">
              <i className="fas fa-calendar-alt"></i>
              <span>{today}</span>
            </div>
          </div>
        </div>
      </div>

      {config.length > 0 && (
        <div className="dashboard-stats-section">
          <h2 className="dashboard-section-title">
            <i className="fas fa-chart-bar"></i> Statistics Overview
          </h2>
          <div className="dashboard-stats-grid">
            {config.map((stat) => (
              <div key={stat.key} className="dashboard-stat-card">
                <div className="dashboard-stat-icon" style={{ color: themeColor }}>
                  <i className={`fas ${stat.icon}`}></i>
                </div>
                <div className="dashboard-stat-content">
                  <div className="dashboard-stat-value" style={{ color: themeColor }}>
                    {(statsData[stat.key] ?? 0).toLocaleString()}
                  </div>
                  <div className="dashboard-stat-title">{stat.title}</div>
                </div>
                <div className="stat-bottom-line" style={{ background: themeColor}}></div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="dashboard-content">
        <div className="dashboard-note" style={{ borderLeft: `4px solid ${themeColor}` }}>
          <p>{info.note}</p>
        </div>
        {children}
      </div>

      <div className="dashboard-footer">
        <div className="footer-info">
          <div className="system-status">
            FDTMS • {role} dashboard
          </div>
          <div className="version-info">{new Date().getFullYear()} FDTMS</div>
        </div>
      </div>
    </div>
  );
}
