'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Store, ShoppingBag, Layers, Puzzle, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavLink { href: string; label: string; icon: React.ReactNode; }

const clientLinks: NavLink[] = [
  { href: '/webstore', label: 'Webstore', icon: <Store className="h-4 w-4" /> },
  { href: '/theme-store', label: 'Theme Store', icon: <ShoppingBag className="h-4 w-4" /> },
];
const adminLinks: NavLink[] = [
  { href: '/', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
  { href: '/theme-management', label: 'Theme Management', icon: <Layers className="h-4 w-4" /> },
  { href: '/component-management', label: 'Components', icon: <Puzzle className="h-4 w-4" /> },
];

function NavGroup({ label, links }: { label: string; links: NavLink[] }) {
  const pathname = usePathname();
  return (
    <>
      <div className="sidebar-section-label">{label}</div>
      {links.map((link) => {
        const isActive = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
        return (
          <Link key={link.href} href={link.href} className={cn('sidebar-link', isActive && 'active')}>
            {link.icon}
            {link.label}
          </Link>
        );
      })}
    </>
  );
}

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-mark"><Zap className="h-4 w-4 text-white" /></div>
        <div className="sidebar-logo-text">Theme Engine</div>
        <div className="sidebar-logo-sub">AI-Driven Commerce</div>
      </div>
      <nav className="sidebar-nav">
        <NavGroup label="Client" links={clientLinks} />
        <div style={{ marginTop: 8 }}><NavGroup label="Admin" links={adminLinks} /></div>
      </nav>
      <div className="sidebar-footer">v1.0.0 · Prototype</div>
    </aside>
  );
}
