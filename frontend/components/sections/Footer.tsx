import React from 'react';
import { Camera, Share2, MessageCircle, PlayCircle, Briefcase, Music2, ExternalLink } from 'lucide-react';

interface FooterLink {
  label: string;
  url: string;
}

interface FooterColumn {
  heading: string;
  links: FooterLink[];
}

interface FooterProps {
  columns: FooterColumn[];
  copyright_text?: string;
  show_social_icons?: boolean;
  social_platforms?: string[];
  [key: string]: unknown;
}

const SOCIAL_ICONS: Record<string, React.ReactElement> = {
  instagram: <Camera size={20} />,
  facebook: <Share2 size={20} />,
  twitter: <MessageCircle size={20} />,
  tiktok: <Music2 size={20} />,
  youtube: <PlayCircle size={20} />,
  linkedin: <Briefcase size={20} />,
};

export default function Footer({
  columns = [],
  copyright_text,
  show_social_icons = true,
  social_platforms = ['instagram', 'facebook'],
}: FooterProps) {
  const year = new Date().getFullYear();
  const copyrightDisplay = copyright_text || `© ${year} All rights reserved`;

  return (
    <footer
      style={{
        backgroundColor: '#1a1a1a',
        color: '#e5e7eb',
        padding: '3rem 2rem 1.5rem',
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${Math.max(columns.length, 1)}, 1fr)`,
            gap: '2rem',
            marginBottom: '2.5rem',
          }}
        >
          {columns.map((col, i) => (
            <div key={i}>
              <h4
                style={{
                  color: '#ffffff',
                  marginBottom: '1rem',
                  fontFamily: 'var(--theme-heading-font-family)',
                }}
              >
                {col.heading}
              </h4>
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {(col.links || []).map((link, j) => {
                  const safeUrl =
                    link.url &&
                    (link.url.startsWith('/') || link.url.startsWith('http'))
                      ? link.url
                      : '#';
                  return (
                    <li key={j} style={{ marginBottom: '0.5rem' }}>
                      <a
                        href={safeUrl}
                        style={{ color: '#9ca3af', fontSize: '0.9rem' }}
                      >
                        {link.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div
          style={{
            borderTop: '1px solid rgba(255,255,255,0.1)',
            paddingTop: '1.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>{copyrightDisplay}</p>
          {show_social_icons && (
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              {(social_platforms || []).map((platform) => (
                <span
                  key={platform}
                  style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                  title={platform}
                >
                  {SOCIAL_ICONS[platform] || <ExternalLink size={20} />}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
