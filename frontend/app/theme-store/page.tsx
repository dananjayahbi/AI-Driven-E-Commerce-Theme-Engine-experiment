import { fetchThemes, Theme } from '@/lib/api/themes';

function themeColor(theme: Theme): string {
  return theme.json_config?.theme_metadata?.global_styles?.primary_color ?? '#6366f1';
}

function ThemePreviewSwatch({ theme }: { theme: Theme }) {
  const primary = themeColor(theme);
  const secondary =
    theme.json_config?.theme_metadata?.global_styles?.secondary_color ?? '#94a3b8';
  return (
    <div
      className="store-theme-preview"
      style={{ background: primary }}
    >
      {/* Mock UI chrome */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 32,
          background: 'rgba(0,0,0,0.18)',
          display: 'flex',
          alignItems: 'center',
          padding: '0 10px',
          gap: 6,
        }}
      >
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'rgba(255,255,255,0.4)' }} />
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'rgba(255,255,255,0.4)' }} />
        <div style={{ flex: 1, height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.2)', margin: '0 8px' }} />
      </div>
      <div
        style={{
          position: 'absolute',
          top: 44,
          left: 12,
          right: 12,
          height: 40,
          borderRadius: 6,
          background: 'rgba(0,0,0,0.2)',
          display: 'flex',
          alignItems: 'center',
          padding: '0 10px',
          gap: 6,
        }}
      >
        <div style={{ width: 12, height: 12, borderRadius: 3, background: secondary, opacity: 0.7 }} />
        <div style={{ height: 5, flex: 1, borderRadius: 2, background: 'rgba(255,255,255,0.3)' }} />
        <div style={{ width: 32, height: 5, borderRadius: 2, background: 'rgba(255,255,255,0.5)' }} />
      </div>
      <div
        style={{
          position: 'absolute',
          top: 96,
          left: 12,
          right: 12,
          height: 5,
          borderRadius: 2,
          background: 'rgba(255,255,255,0.25)',
        }}
      />
    </div>
  );
}

export default async function ThemeStorePage() {
  const published = await fetchThemes('published');

  return (
    <>
      {/* Top bar */}
      <div className="dashboard-topbar">
        <span className="dashboard-topbar-title">Theme Store</span>
        <div className="dashboard-topbar-sep" />
        <span className="dashboard-topbar-sub">{published.length} published theme{published.length !== 1 ? 's' : ''}</span>
      </div>

      <div className="dashboard-content">
        {published.length === 0 ? (
          <div className="card" style={{ marginTop: 8 }}>
            <div className="empty-state">
              <span className="empty-icon">🛍️</span>
              <div className="empty-title">Theme store is empty</div>
              <div className="empty-desc">
                Published themes will appear here. Go to{' '}
                <a href="/theme-management" style={{ color: '#6366f1', textDecoration: 'none', fontWeight: 600 }}>
                  Theme Management
                </a>{' '}
                to approve and publish themes.
              </div>
            </div>
          </div>
        ) : (
          <div className="theme-store-grid">
            {published.map((theme) => (
              <div key={theme.id} className="store-theme-card">
                <ThemePreviewSwatch theme={theme} />
                <div className="store-theme-info">
                  <div className="store-theme-name">{theme.name}</div>
                  <div className="store-theme-meta">
                    {theme.industry}
                    {theme.json_config?.theme_metadata?.mood
                      ? ` · ${theme.json_config.theme_metadata.mood}`
                      : ''}
                  </div>
                  <div className="store-theme-actions">
                    <a
                      href={`/preview/${theme.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary btn-sm"
                    >
                      Preview ↗
                    </a>
                    <span
                      style={{
                        fontSize: 11,
                        color: '#94a3b8',
                        alignSelf: 'center',
                        marginLeft: 4,
                      }}
                    >
                      Published{' '}
                      {theme.published_at
                        ? new Date(theme.published_at).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })
                        : ''}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
