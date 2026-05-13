import ComponentManagementClient from '@/components/dashboard/ComponentManagementClient';

export default function ComponentManagementPage() {
  return (
    <>
      <div className="dashboard-topbar">
        <span className="dashboard-topbar-title">Component Management</span>
        <div className="dashboard-topbar-sep" />
        <span className="dashboard-topbar-sub">
          Review, approve, and expose components for AI theme generation
        </span>
      </div>

      <div className="dashboard-content" style={{ display: 'flex', flexDirection: 'column' }}>
        <ComponentManagementClient />
      </div>
    </>
  );
}
