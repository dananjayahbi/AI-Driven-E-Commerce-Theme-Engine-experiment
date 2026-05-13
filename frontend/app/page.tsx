import Link from 'next/link';
import { fetchThemes } from '@/lib/api/themes';

function StatusBadge({ status }: { status: string }) {
  const classMap: Record<string, string> = {
    draft: 'badge-staging',
    under_review: 'badge-approved',
    published: 'badge-published',
    archived: 'badge-archived',
  };
  const labelMap: Record<string, string> = {
    draft: 'Staging',
    under_review: 'Approved',
    published: 'Published',
    archived: 'Archived',
  };
  return (
    <span className={`badge ${classMap[status] ?? 'badge-archived'}`}>
      {labelMap[status] ?? status}
    </span>
  );
}

export default async function DashboardPage() {
  const [all, staging, approved, published] = await Promise.all([
    fetchThemes(),
    fetchThemes('draft'),
    fetchThemes('under_review'),
    fetchThemes('published'),
  ]);

  const stats = [
    { label: 'Total Themes', value: all.length, desc: 'All time', color: '#6366f1' },
    { label: 'Staging', value: staging.length, desc: 'Awaiting review', color: '#f59e0b' },
    { label: 'Approved', value: approved.length, desc: 'Ready to publish', color: '#8b5cf6' },
    { label: 'Published', value: published.length, desc: 'Live in store', color: '#10b981' },
  ];

  return (
    <>
      {/* Top bar */}
      <div className="dashboard-topbar">
        <span className="dashboard-topbar-title">Dashboard</span>
        <div className="dashboard-topbar-sep" />
        <span className="dashboard-topbar-sub">Overview</span>
      </div>

      <div className="dashboard-content">
        {/* Stats */}
        <div className="stats-grid">
          {stats.map((s) => (
            <div key={s.label} className="stat-card">
              <div className="stat-label">{s.label}</div>
              <div className="stat-value" style={{ color: s.color }}>
                {s.value}
              </div>
              <div className="stat-desc">{s.desc}</div>
            </div>
          ))}
        </div>

        {/* Quick actions */}
        <div style={{ marginBottom: 26 }}>
          <div className="section-heading">Quick Actions</div>
          <div className="quick-actions">
            <Link href="/theme-management" className="btn btn-primary">
              Theme Queue
            </Link>
            <Link href="/theme-store" className="btn btn-neutral">
              Browse Theme Store
            </Link>
            <Link href="/webstore" className="btn btn-neutral">
              Open Webstore
            </Link>
          </div>
        </div>

        {/* Recent themes table */}
        <div>
          <div className="section-heading">Recent Themes</div>
          {all.length === 0 ? (
            <div className="card">
              <div className="empty-state">
                <span className="empty-icon">🎨</span>
                <div className="empty-title">No themes yet</div>
                <div className="empty-desc">
                  Ask GitHub Copilot to generate a theme, or push one via the MCP server.
                </div>
              </div>
            </div>
          ) : (
            <div className="card">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Industry</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {all.slice(0, 10).map((theme) => (
                    <tr key={theme.id}>
                      <td style={{ fontWeight: 600, color: '#0f172a' }}>{theme.name}</td>
                      <td style={{ textTransform: 'capitalize', color: '#64748b' }}>
                        {theme.industry}
                      </td>
                      <td>
                        <StatusBadge status={theme.status} />
                      </td>
                      <td style={{ color: '#94a3b8' }}>
                        {new Date(theme.created_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </td>
                      <td>
                        <a
                          href={`/preview/${theme.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-neutral btn-sm"
                        >
                          Preview ↗
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

