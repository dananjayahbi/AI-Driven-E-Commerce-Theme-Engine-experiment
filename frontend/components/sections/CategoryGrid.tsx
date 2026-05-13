import { resolveImageUrl } from '@/lib/image-service/resolver';

interface CategoryItem {
  name: string;
  image_query: string;
  url?: string;
}

interface CategoryGridProps {
  title?: string;
  categories: CategoryItem[];
  columns?: number;
  style?: 'overlay' | 'card' | 'minimal';
  [key: string]: unknown;
}

export default function CategoryGrid({
  title,
  categories = [],
  columns = 4,
  style: displayStyle = 'overlay',
}: CategoryGridProps) {
  const cols = Math.min(Math.max(columns, 2), 6);

  return (
    <div style={{ padding: '4rem 2rem', backgroundColor: 'var(--theme-background-color)' }}>
      <div className="container">
        {title && (
          <h2 style={{ textAlign: 'center', marginBottom: '2.5rem', fontSize: '2rem', fontFamily: 'var(--theme-heading-font-family)' }}>
            {title}
          </h2>
        )}
        <div style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gap: '1.5rem',
        }}>
          {categories.map((cat, i) => {
            const imgUrl = resolveImageUrl(cat.image_query || `${cat.name} product category`, 400, 300);
            const safeUrl = cat.url && (cat.url.startsWith('/') || cat.url.startsWith('http')) ? cat.url : '#';

            return (
              <a key={i} href={safeUrl} style={{ textDecoration: 'none' }}>
                <div style={{
                  position: 'relative',
                  borderRadius: 'var(--theme-border-radius)',
                  overflow: 'hidden',
                  aspectRatio: '4/3',
                  cursor: 'pointer',
                }}>
                  <div style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundImage: `url(${imgUrl})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    transition: 'transform 0.3s ease',
                  }} />
                  {displayStyle === 'overlay' && (
                    <div style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'linear-gradient(to top, rgba(0,0,0,0.7), transparent)',
                      display: 'flex',
                      alignItems: 'flex-end',
                      padding: '1rem',
                    }}>
                      <span style={{ color: '#fff', fontWeight: '700', fontSize: '1.1rem' }}>
                        {cat.name}
                      </span>
                    </div>
                  )}
                  {displayStyle !== 'overlay' && (
                    <div style={{ padding: '0.75rem', backgroundColor: 'var(--theme-background-color)', textAlign: 'center' }}>
                      <span style={{ fontWeight: '600', color: 'var(--theme-text-color)' }}>{cat.name}</span>
                    </div>
                  )}
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}
