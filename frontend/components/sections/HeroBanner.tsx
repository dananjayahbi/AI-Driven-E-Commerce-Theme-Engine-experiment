import React from 'react';
import { resolveImageUrl } from '@/lib/image-service/resolver';

interface HeroBannerProps {
  headline: string;
  subheadline?: string;
  cta_text?: string;
  cta_url?: string;
  image_query: string;
  text_alignment?: 'left' | 'center' | 'right';
  overlay_opacity?: number;
  height?: 'short' | 'medium' | 'tall' | 'full_screen';
  [key: string]: unknown;
}

const heightMap = {
  short: '300px',
  medium: '450px',
  tall: '600px',
  full_screen: '100vh',
};

export default function HeroBanner({
  headline,
  subheadline,
  cta_text,
  cta_url,
  image_query,
  text_alignment = 'center',
  overlay_opacity = 0.4,
  height = 'tall',
}: HeroBannerProps) {
  const imageUrl = resolveImageUrl(image_query || 'professional e-commerce hero background', 1600, 900);
  const bannerHeight = heightMap[height] || '600px';

  const containerStyle: React.CSSProperties = {
    position: 'relative',
    width: '100%',
    height: bannerHeight,
    display: 'flex',
    alignItems: 'center',
    justifyContent: text_alignment === 'left' ? 'flex-start' : text_alignment === 'right' ? 'flex-end' : 'center',
    overflow: 'hidden',
    backgroundImage: `url(${imageUrl})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  };

  const overlayStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    backgroundColor: `rgba(0,0,0,${overlay_opacity})`,
  };

  const contentStyle: React.CSSProperties = {
    position: 'relative',
    zIndex: 1,
    textAlign: text_alignment,
    padding: '2rem',
    maxWidth: '700px',
    color: '#ffffff',
  };

  const safeCtaUrl = cta_url && (cta_url.startsWith('http') || cta_url.startsWith('/')) ? cta_url : '#';

  return (
    <div style={containerStyle}>
      <div style={overlayStyle} />
      <div style={contentStyle}>
        <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: '800', marginBottom: '1rem', fontFamily: 'var(--theme-heading-font-family)' }}>
          {headline}
        </h1>
        {subheadline && (
          <p style={{ fontSize: '1.125rem', marginBottom: '1.5rem', opacity: 0.9 }}>
            {subheadline}
          </p>
        )}
        {cta_text && (
          <a href={safeCtaUrl} className="btn btn-primary" style={{ fontSize: '1rem' }}>
            {cta_text}
          </a>
        )}
      </div>
    </div>
  );
}
