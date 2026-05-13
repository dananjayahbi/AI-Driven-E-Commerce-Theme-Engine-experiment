import { resolveImageUrl } from '@/lib/image-service/resolver';

interface PromoBannerProps {
  headline: string;
  subheadline?: string;
  cta_text?: string;
  cta_url?: string;
  background_color?: string;
  text_color?: string;
  image_query?: string;
  badge_text?: string;
  countdown_end_date?: string;
  [key: string]: unknown;
}

export default function PromoBanner({
  headline,
  subheadline,
  cta_text,
  cta_url,
  background_color,
  text_color = '#ffffff',
  image_query,
  badge_text,
}: PromoBannerProps) {
  const bgColor = background_color || 'var(--theme-accent-color)';
  const imageUrl = image_query ? resolveImageUrl(image_query, 1200, 400) : null;
  const safeCtaUrl =
    cta_url && (cta_url.startsWith('/') || cta_url.startsWith('http'))
      ? cta_url
      : '#';

  return (
    <div
      style={{
        padding: '3.5rem 2rem',
        backgroundColor: bgColor,
        backgroundImage: imageUrl
          ? `linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.45)), url(${imageUrl})`
          : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: text_color,
        textAlign: 'center',
        position: 'relative',
      }}
    >
      {badge_text && (
        <span
          style={{
            display: 'inline-block',
            padding: '0.25rem 0.75rem',
            backgroundColor: 'rgba(255,255,255,0.2)',
            borderRadius: '999px',
            fontSize: '0.8rem',
            fontWeight: '700',
            marginBottom: '1rem',
          }}
        >
          {badge_text}
        </span>
      )}
      <h2
        style={{
          fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
          fontFamily: 'var(--theme-heading-font-family)',
          marginBottom: '0.75rem',
        }}
      >
        {headline}
      </h2>
      {subheadline && (
        <p style={{ fontSize: '1.1rem', opacity: 0.9, marginBottom: '1.5rem' }}>
          {subheadline}
        </p>
      )}
      {cta_text && (
        <a
          href={safeCtaUrl}
          className="btn"
          style={{
            backgroundColor: 'white',
            color: bgColor,
            fontWeight: '700',
          }}
        >
          {cta_text}
        </a>
      )}
    </div>
  );
}
