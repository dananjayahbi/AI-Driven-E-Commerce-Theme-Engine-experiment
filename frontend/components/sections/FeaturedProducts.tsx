import { Package } from 'lucide-react';

interface FeaturedProductsProps {
  title?: string;
  grid_columns: number;
  data_source: 'new_arrivals' | 'best_sellers' | 'featured' | 'on_sale';
  max_items?: number;
  show_add_to_cart?: boolean;
  [key: string]: unknown;
}

// Placeholder product cards for prototype
function ProductCard({ index, showCart }: { index: number; showCart: boolean }) {
  return (
    <div style={{
      border: '1px solid rgba(0,0,0,0.1)',
      borderRadius: 'var(--theme-border-radius)',
      overflow: 'hidden',
      backgroundColor: '#f8f9fa',
    }}>
      <div style={{ height: '200px', background: `hsl(${(index * 40) % 360}, 30%, 85%)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(0,0,0,0.25)' }}><Package size={48} /></span>
      </div>
      <div style={{ padding: '1rem' }}>
        <h3 style={{ fontSize: '0.95rem', marginBottom: '0.25rem' }}>Product {index + 1}</h3>
        <p style={{ color: 'var(--theme-primary-color)', fontWeight: '700', marginBottom: '0.75rem' }}>${(19.99 + index * 10).toFixed(2)}</p>
        {showCart && (
          <button className="btn btn-primary" style={{ width: '100%', fontSize: '0.85rem', padding: '0.5rem' }}>
            Add to Cart
          </button>
        )}
      </div>
    </div>
  );
}

export default function FeaturedProducts({
  title,
  grid_columns = 4,
  data_source = 'featured',
  max_items = 8,
  show_add_to_cart = true,
}: FeaturedProductsProps) {
  const cols = Math.min(Math.max(grid_columns, 2), 6);
  const count = Math.min(max_items || 8, 12);

  const sourceLabel: Record<string, string> = {
    new_arrivals: 'New Arrivals',
    best_sellers: 'Best Sellers',
    featured: 'Featured Products',
    on_sale: 'On Sale',
  };

  return (
    <div style={{ padding: '4rem 2rem', backgroundColor: 'var(--theme-background-color)' }}>
      <div className="container">
        {(title || sourceLabel[data_source]) && (
          <h2 style={{ textAlign: 'center', marginBottom: '2.5rem', fontSize: '2rem', fontFamily: 'var(--theme-heading-font-family)' }}>
            {title || sourceLabel[data_source]}
          </h2>
        )}
        <div style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gap: '1.5rem',
        }}>
          {Array.from({ length: count }).map((_, i) => (
            <ProductCard key={i} index={i} showCart={show_add_to_cart ?? true} />
          ))}
        </div>
      </div>
    </div>
  );
}
