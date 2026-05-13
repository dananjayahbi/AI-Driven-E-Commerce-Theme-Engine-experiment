import { resolveImageUrl } from '@/lib/image-service/resolver';
import { Star } from 'lucide-react';

interface TestimonialItem {
  author_name: string;
  author_title?: string;
  quote: string;
  rating?: number;
  author_image_query?: string;
}

interface TestimonialsProps {
  title?: string;
  testimonials: TestimonialItem[];
  display_style?: 'carousel' | 'grid';
  show_rating?: boolean;
  [key: string]: unknown;
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div style={{ display: 'flex', gap: '2px', marginBottom: '0.5rem' }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={14}
          style={{ color: '#f59e0b', fill: i < rating ? '#f59e0b' : 'none' }}
        />
      ))}
    </div>
  );
}

export default function Testimonials({
  title,
  testimonials = [],
  display_style = 'grid',
  show_rating = true,
}: TestimonialsProps) {
  return (
    <div style={{ padding: '4rem 2rem', backgroundColor: 'rgba(0,0,0,0.02)' }}>
      <div className="container">
        {title && (
          <h2 style={{ textAlign: 'center', marginBottom: '2.5rem', fontSize: '2rem', fontFamily: 'var(--theme-heading-font-family)' }}>
            {title}
          </h2>
        )}
        <div style={{
          display: 'grid',
          gridTemplateColumns: display_style === 'grid' ? 'repeat(auto-fit, minmax(280px, 1fr))' : '1fr',
          gap: '1.5rem',
        }}>
          {testimonials.map((t, i) => {
            const avatarUrl = t.author_image_query
              ? resolveImageUrl(t.author_image_query, 80, 80)
              : null;

            return (
              <div key={i} style={{
                padding: '2rem',
                backgroundColor: 'var(--theme-background-color)',
                borderRadius: 'var(--theme-border-radius)',
                boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
              }}>
                {show_rating && t.rating && <StarRating rating={t.rating} />}
                <p style={{ fontStyle: 'italic', marginBottom: '1.25rem', lineHeight: 1.7 }}>
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  {avatarUrl && (
                    <img
                      src={avatarUrl}
                      alt={`${t.author_name} avatar`}
                      style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }}
                    />
                  )}
                  <div>
                    <div style={{ fontWeight: '700' }}>{t.author_name}</div>
                    {t.author_title && (
                      <div style={{ fontSize: '0.85rem', opacity: 0.7 }}>{t.author_title}</div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
