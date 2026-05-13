'use client';

import { usePathname } from 'next/navigation';
import Sidebar from './Sidebar';

// These routes bypass the dashboard shell (they are full-screen renders)
const BYPASS_ROUTES = ['/preview', '/store'];

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const bypass = BYPASS_ROUTES.some((r) => pathname.startsWith(r));

  if (bypass) return <>{children}</>;

  return (
    <div className="dashboard-shell">
      <Sidebar />
      <main className="dashboard-main">{children}</main>
    </div>
  );
}
