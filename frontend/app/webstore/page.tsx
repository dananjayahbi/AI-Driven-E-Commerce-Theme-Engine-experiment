import { fetchThemes } from '@/lib/api/themes';

export default async function WebstorePage() {
  const published = await fetchThemes('published');
  const activeTheme = published[0] ?? null;

  return (
    <>
      {/* Top bar */}
      <div className="dashboard-topbar">
        <span className="dashboard-topbar-title">Webstore</span>
        <div className="dashboard-topbar-sep" />
        <span className="dashboard-topbar-sub">Your live storefront</span>
      </div>

      <div className="dashboard-content">
        {/* Store hero */}
        <div className="store-hero">
          <div className="store-hero-text">
            {activeTheme ? (
              <>
                <h2>{activeTheme.name}</h2>
                <p style={{ marginBottom: 16 }}>
                  <span className="store-status-dot" />
                  <strong style={{ color: '#10b981' }}>Live</strong>
                  {'  ·  '}
                  <span style={{ textTransform: 'capitalize' }}>{activeTheme.industry}</span>
                  {'  ·  '}
                  <span style={{ textTransform: 'capitalize' }}>
                    {activeTheme.json_config?.theme_metadata?.mood ?? '—'}
                  </span>
                </p>
                <p>
                  This is the currently published theme powering your storefront. Click the button
                  to open it in a new tab.
                </p>
              </>
            ) : (
              <>
                <h2>No active theme</h2>
                <p>
                  No theme has been published yet. Go to{' '}
                  <a href="/theme-management" style={{ color: '#6366f1', textDecoration: 'none', fontWeight: 600 }}>
                    Theme Management
                  </a>{' '}
                  to approve and publish a theme.
                </p>
              </>
            )}
          </div>

          {activeTheme && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-end', flexShrink: 0 }}>
              <a
                href={`/preview/${activeTheme.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
                style={{ fontSize: 13.5 }}
              >
                Open Webstore ↗
              </a>
              <a
                href={`/preview/${activeTheme.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-neutral"
                style={{ fontSize: 13.5 }}
              >
                Preview Theme ↗
              </a>
            </div>
          )}
        </div>

        {/* Published themes list */}
        {published.length > 1 && (
          <div>
            <div className="section-heading">All Published Themes</div>
            <div className="card">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Industry</th>
                    <th>Mood</th>
                    <th>Published</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {published.map((theme, idx) => (
                    <tr key={theme.id}>
                      <td style={{ fontWeight: 600, color: '#0f172a' }}>
                        {theme.name}
                        {idx === 0 && (
                          <span className="badge badge-published" style={{ marginLeft: 8 }}>
                            Active
                          </span>
                        )}
                      </td>
                      <td style={{ textTransform: 'capitalize', color: '#64748b' }}>{theme.industry}</td>
                      <td style={{ textTransform: 'capitalize', color: '#64748b' }}>
                        {theme.json_config?.theme_metadata?.mood ?? '—'}
                      </td>
                      <td style={{ color: '#94a3b8' }}>
                        {theme.published_at
                          ? new Date(theme.published_at).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })
                          : '—'}
                      </td>
                      <td>
                        <a
                          href={`/preview/${theme.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-neutral btn-sm"
                        >
                          Open ↗
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {published.length === 0 && (
          <div className="card">
            <div className="empty-state">
              <span className="empty-icon">🏪</span>
              <div className="empty-title">No published themes</div>
              <div className="empty-desc">
                Approve a theme in Theme Management, then publish it to see it here.
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
