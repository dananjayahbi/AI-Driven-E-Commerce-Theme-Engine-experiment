import ThemeManagementClient from '@/components/dashboard/ThemeManagementClient';

export default function ThemeManagementPage() {
  return (
    <>
      {/* Top bar */}
      <div className="dashboard-topbar">
        <span className="dashboard-topbar-title">Theme Management</span>
        <div className="dashboard-topbar-sep" />
        <span className="dashboard-topbar-sub">Review, approve and publish themes</span>
      </div>

      <div className="dashboard-content" style={{ display: 'flex', flexDirection: 'column' }}>
        <ThemeManagementClient />
      </div>
    </>
  );
}
