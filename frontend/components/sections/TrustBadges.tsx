import React from 'react';
import { Shield, Lock, Truck, RefreshCw, Star, CheckCircle2, Heart, Award, Phone } from 'lucide-react';

interface BadgeItem {
  label: string;
  icon: string;
  description?: string;
}

interface TrustBadgesProps {
  title?: string;
  badges: BadgeItem[];
  layout?: 'row' | 'grid';
  [key: string]: unknown;
}

const ICON_MAP: Record<string, React.ReactElement> = {
  shield: <Shield size={40} />,
  lock: <Lock size={40} />,
  truck: <Truck size={40} />,
  refresh: <RefreshCw size={40} />,
  star: <Star size={40} />,
  check: <CheckCircle2 size={40} />,
  heart: <Heart size={40} />,
  award: <Award size={40} />,
  phone: <Phone size={40} />,
};

export default function TrustBadges({
  title,
  badges = [],
  layout = 'row',
}: TrustBadgesProps) {
  return (
    <div
      style={{
        padding: '3rem 2rem',
        backgroundColor: 'rgba(0,0,0,0.02)',
      }}
    >
      <div className="container">
        {title && (
          <h2
            style={{
              textAlign: 'center',
              marginBottom: '2rem',
              fontSize: '1.75rem',
              fontFamily: 'var(--theme-heading-font-family)',
            }}
          >
            {title}
          </h2>
        )}
        <div
          style={{
            display: layout === 'row' ? 'flex' : 'grid',
            gridTemplateColumns:
              layout === 'grid'
                ? 'repeat(auto-fit, minmax(150px, 1fr))'
                : undefined,
            justifyContent: layout === 'row' ? 'center' : undefined,
            flexWrap: layout === 'row' ? 'wrap' : undefined,
            gap: '2rem',
          }}
        >
          {badges.map((badge, i) => (
            <div key={i} style={{ textAlign: 'center', padding: '0.5rem' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem', color: 'var(--theme-primary-color)' }}>
                {ICON_MAP[badge.icon] || <CheckCircle2 size={40} />}
              </div>
              <div
                style={{
                  fontWeight: '700',
                  marginBottom: badge.description ? '0.25rem' : 0,
                }}
              >
                {badge.label}
              </div>
              {badge.description && (
                <div style={{ fontSize: '0.85rem', opacity: 0.7 }}>
                  {badge.description}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
