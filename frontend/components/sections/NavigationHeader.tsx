import React from 'react';
import { Search, ShoppingCart, User } from 'lucide-react';

interface NavLink {
  label: string;
  url: string;
}

interface NavigationHeaderProps {
  logo_text?: string;
  logo_image_query?: string;
  menu_links: NavLink[];
  show_search?: boolean;
  show_cart?: boolean;
  show_account?: boolean;
  sticky?: boolean;
  background_color?: string;
  [key: string]: unknown;
}

export default function NavigationHeader({
  logo_text,
  menu_links = [],
  show_cart = true,
  show_search = true,
  show_account = true,
  sticky = true,
  background_color,
}: NavigationHeaderProps) {
  const navStyle: React.CSSProperties = {
    backgroundColor: background_color || 'var(--theme-background-color)',
    borderBottom: '1px solid rgba(0,0,0,0.1)',
    padding: '1rem 2rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: sticky ? 'sticky' : 'relative',
    top: sticky ? 0 : undefined,
    zIndex: 100,
    boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
  };

  return (
    <nav style={navStyle}>
      <div style={{ fontWeight: '800', fontSize: '1.25rem', color: 'var(--theme-primary-color)' }}>
        {logo_text || 'Store'}
      </div>

      <ul style={{ display: 'flex', gap: '1.5rem', listStyle: 'none', margin: 0, padding: 0 }}>
        {menu_links.map((link, i) => (
          <li key={i}>
            <a
              href={link.url || '#'}
              style={{ color: 'var(--theme-text-color)', fontWeight: '500', fontSize: '0.9rem' }}
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>

      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        {show_search && <span style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}><Search size={20} /></span>}
        {show_cart && <span style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}><ShoppingCart size={20} /></span>}
        {show_account && <span style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}><User size={20} /></span>}
      </div>
    </nav>
  );
}
