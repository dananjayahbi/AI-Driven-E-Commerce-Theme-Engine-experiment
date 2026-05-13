import { resolveImageUrl } from '@/lib/image-service/resolver';

interface BrandStoryProps {
  headline: string;
  body: string;
  image_query: string;
  image_position?: 'left' | 'right';
  cta_text?: string;
  cta_url?: string;
  quote?: string;
  [key: string]: unknown;
}

export default function BrandStory({
  headline,
  body,
  image_query,
  image_position = 'left',
  cta_text,
  cta_url,
  quote,
}: BrandStoryProps) {
  const imageUrl = resolveImageUrl(
    image_query || 'brand lifestyle authentic photography',
    700,
    500
  );
  const safeCtaUrl =
    cta_url && (cta_url.startsWith('/') || cta_url.startsWith('http'))
      ? cta_url
      : '#';

  const textColumn = (
    <div style={{ flex: 1, padding: '2rem' }}>
      <h2
        style={{
          fontSize: '2.25rem',
          marginBottom: '1.25rem',
          fontFamily: 'var(--theme-heading-font-family)',
        }}
      >
        {headline}
      </h2>
      {quote && (
        <blockquote
          style={{
            borderLeft: '4px solid var(--theme-primary-color)',
            paddingLeft: '1.25rem',
            marginBottom: '1.25rem',
            fontStyle: 'italic',
            fontSize: '1.2rem',
            color: 'var(--theme-primary-color)',
          }}
        >
          {quote}
        </blockquote>
      )}
      <p style={{ lineHeight: 1.8, marginBottom: cta_text ? '1.5rem' : 0 }}>
        {body}
      </p>
      {cta_text && (
        <a href={safeCtaUrl} className="btn btn-primary">
          {cta_text}
        </a>
      )}
    </div>
  );

  const imageColumn = (
    <div style={{ flex: 1 }}>
      <img
        src={imageUrl}
        alt={headline}
        style={{
          width: '100%',
          height: '500px',
          objectFit: 'cover',
          borderRadius: 'var(--theme-border-radius)',
        }}
      />
    </div>
  );

  return (
    <div
      style={{
        padding: '5rem 2rem',
        backgroundColor: 'var(--theme-background-color)',
      }}
    >
      <div
        className="container"
        style={{
          display: 'flex',
          gap: '3rem',
          alignItems: 'center',
          flexWrap: 'wrap',
        }}
      >
        {image_position === 'left' ? (
          <>
            {imageColumn}
            {textColumn}
          </>
        ) : (
          <>
            {textColumn}
            {imageColumn}
          </>
        )}
      </div>
    </div>
  );
}
