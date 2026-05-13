import { Package } from 'lucide-react';

interface ProductCarouselProps {
  title?: string;
  data_source: 'new_arrivals' | 'best_sellers' | 'featured' | 'on_sale';
  max_items?: number;
  show_add_to_cart?: boolean;
  card_width?: 'narrow' | 'medium' | 'wide';
  [key: string]: unknown;
}

export default function ProductCarousel({
  title,
  data_source = 'featured',
  max_items = 8,
  show_add_to_cart = true,
  card_width = 'medium',
}: ProductCarouselProps) {
  const widthMap: Record<string, string> = {
    narrow: '180px',
    medium: '240px',
    wide: '320px',
  };
  const cardW = widthMap[card_width] || '240px';
  const count = Math.min(max_items || 8, 12);

  const sourceLabel: Record<string, string> = {
    new_arrivals: 'New Arrivals',
    best_sellers: 'Best Sellers',
    featured: 'Featured Products',
    on_sale: 'On Sale',
  };

  return (
    <div
      style={{
        padding: '3rem 2rem',
        backgroundColor: 'var(--theme-background-color)',
      }}
    >
      <div className="container">
        {(title || sourceLabel[data_source]) && (
          <h2
            style={{
              fontSize: '1.75rem',
              marginBottom: '1.5rem',
              fontFamily: 'var(--theme-heading-font-family)',
            }}
          >
            {title || sourceLabel[data_source]}
          </h2>
        )}
        <div
          style={{
            display: 'flex',
            gap: '1.25rem',
            overflowX: 'auto',
            paddingBottom: '1rem',
          }}
        >
          {Array.from({ length: count }).map((_, i) => (
            <div
              key={i}
              style={{
                minWidth: cardW,
                border: '1px solid rgba(0,0,0,0.1)',
                borderRadius: 'var(--theme-border-radius)',
                overflow: 'hidden',
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  height: '160px',
                  background: `hsl(${(i * 40) % 360}, 30%, 85%)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(0,0,0,0.25)' }}><Package size={40} /></span>
              </div>
              <div style={{ padding: '0.75rem' }}>
                <h3 style={{ fontSize: '0.9rem', marginBottom: '0.25rem' }}>
                  Product {i + 1}
                </h3>
                <p
                  style={{
                    color: 'var(--theme-primary-color)',
                    fontWeight: '700',
                    fontSize: '0.9rem',
                    marginBottom: '0.5rem',
                  }}
                >
                  ${(19.99 + i * 8).toFixed(2)}
                </p>
                {show_add_to_cart && (
                  <button
                    className="btn btn-primary"
                    style={{ width: '100%', fontSize: '0.8rem', padding: '0.4rem' }}
                  >
                    Add to Cart
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
