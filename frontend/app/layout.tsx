import type { Metadata } from 'next';
import '../styles/globals.css';
import '../styles/dashboard.css';
import DashboardShell from '@/components/dashboard/DashboardShell';

export const metadata: Metadata = {
  title: 'Theme Engine',
  description: 'AI-Driven E-Commerce Theme Engine',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <DashboardShell>{children}</DashboardShell>
      </body>
    </html>
  );
}
