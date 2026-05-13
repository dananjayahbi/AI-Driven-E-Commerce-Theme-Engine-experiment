import { resolveImageUrl } from '@/lib/image-service/resolver';

interface NewsletterSignupProps {
  title?: string;
  description?: string;
  placeholder_text?: string;
  button_text?: string;
  success_message?: string;
  background_color?: string;
  image_query?: string;
  [key: string]: unknown;
}

export default function NewsletterSignup({
  title,
  description,
  placeholder_text = 'Enter your email address',
  button_text = 'Subscribe',
  background_color,
  image_query,
}: NewsletterSignupProps) {
  const bgColor = background_color || 'var(--theme-secondary-color)';
  const backgroundImage = image_query ? resolveImageUrl(image_query, 1200, 400) : null;

  return (
    <div style={{
      padding: '4rem 2rem',
      backgroundColor: bgColor,
      backgroundImage: backgroundImage ? `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url(${backgroundImage})` : undefined,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      color: '#ffffff',
      textAlign: 'center',
    }}>
      <div className="container" style={{ maxWidth: '600px' }}>
        {title && (
          <h2 style={{ fontSize: '2rem', marginBottom: '1rem', fontFamily: 'var(--theme-heading-font-family)' }}>
            {title}
          </h2>
        )}
        {description && (
          <p style={{ marginBottom: '2rem', opacity: 0.9, lineHeight: 1.7 }}>{description}</p>
        )}
        <form
          onSubmit={(e) => e.preventDefault()}
          style={{ display: 'flex', gap: '0.75rem', maxWidth: '480px', margin: '0 auto' }}
        >
          <input
            type="email"
            placeholder={placeholder_text}
            style={{
              flex: 1,
              padding: '0.75rem 1rem',
              borderRadius: 'var(--theme-border-radius)',
              border: 'none',
              fontSize: '1rem',
            }}
          />
          <button type="submit" className="btn btn-primary" style={{ whiteSpace: 'nowrap' }}>
            {button_text}
          </button>
        </form>
      </div>
    </div>
  );
}
