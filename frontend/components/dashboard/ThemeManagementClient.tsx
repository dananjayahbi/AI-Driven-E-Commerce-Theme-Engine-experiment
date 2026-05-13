'use client';

import { useState, useEffect, useCallback } from 'react';
import { CheckCircle, XCircle, Rocket, Archive, ExternalLink, Loader2, Inbox, ListChecks, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface ThemeConfig {
  theme_metadata?: {
    mood?: string;
    global_styles?: { primary_color?: string; secondary_color?: string };
  };
}

interface Theme {
  id: string;
  name: string;
  industry: string;
  status: string;
  json_config: ThemeConfig;
  created_at: string;
  published_at?: string;
}

type TabKey = 'staging' | 'approved' | 'published';

const TABS: { key: TabKey; label: string; status: string; icon: React.ReactNode; emptyIcon: React.ReactNode; emptyMsg: string }[] = [
  {
    key: 'staging',
    label: 'Staging',
    status: 'draft',
    icon: <Inbox className="h-3.5 w-3.5" />,
    emptyIcon: <Inbox className="h-10 w-10 text-slate-300" />,
    emptyMsg: 'Themes pushed by the MCP server will appear here for review.',
  },
  {
    key: 'approved',
    label: 'Approved',
    status: 'under_review',
    icon: <ListChecks className="h-3.5 w-3.5" />,
    emptyIcon: <ListChecks className="h-10 w-10 text-slate-300" />,
    emptyMsg: 'Approve themes from Staging to see them here, then publish to the store.',
  },
  {
    key: 'published',
    label: 'Published',
    status: 'published',
    icon: <Globe className="h-3.5 w-3.5" />,
    emptyIcon: <Globe className="h-10 w-10 text-slate-300" />,
    emptyMsg: 'Publish approved themes to make them available in the Theme Store.',
  },
];

async function fetchByStatus(status: string): Promise<Theme[]> {
  const res = await fetch(`/api/themes?status=${status}`, { cache: 'no-store' });
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data) ? data : (data.results ?? []);
}

async function doAction(themeId: string, action: string): Promise<boolean> {
  const res = await fetch(`/api/themes/${themeId}/${action}`, { method: 'POST' });
  return res.ok;
}

function ThemeSwatch({ theme }: { theme: Theme }) {
  const primary = theme.json_config?.theme_metadata?.global_styles?.primary_color ?? '#6366f1';
  return (
    <div className="h-32 flex items-end p-3 relative" style={{ background: primary }}>
      {/* mock browser chrome */}
      <div className="absolute inset-x-0 top-0 h-7 flex items-center px-3 gap-1.5" style={{ background: 'rgba(0,0,0,0.2)' }}>
        {[0,1,2].map(i => <div key={i} className="w-2 h-2 rounded-full" style={{ background: 'rgba(255,255,255,0.35)' }} />)}
      </div>
      <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded" style={{ background: 'rgba(0,0,0,0.3)', color: 'rgba(255,255,255,0.85)' }}>
        {theme.industry}
      </span>
    </div>
  );
}

function ThemeCard({ theme, tab, onAction }: { theme: Theme; tab: TabKey; onAction: (id: string, action: string) => void }) {
  const [loading, setLoading] = useState<string | null>(null);
  const mood = theme.json_config?.theme_metadata?.mood;

  const handle = async (action: string) => {
    setLoading(action);
    await onAction(theme.id, action);
    setLoading(null);
  };

  const isLoading = (a: string) => loading === a;

  return (
    <Card className="flex flex-col overflow-hidden hover:border-violet-200 hover:shadow-md transition-all">
      <ThemeSwatch theme={theme} />
      <CardContent className="pt-4 pb-2 flex-1">
        <p className="font-semibold text-sm text-slate-900 truncate">{theme.name}</p>
        <p className="text-xs text-slate-500 capitalize mt-0.5">{theme.industry}{mood ? ` · ${mood}` : ''}</p>
        <p className="text-xs text-slate-400 mt-1.5">
          Added {new Date(theme.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
        </p>
      </CardContent>
      <CardFooter className="pt-0 pb-3 gap-1.5 flex-wrap">
        <Button variant="outline" size="sm" asChild>
          <a href={`/preview/${theme.id}`} target="_blank" rel="noopener noreferrer" className="gap-1">
            Preview <ExternalLink className="h-3 w-3" />
          </a>
        </Button>

        {tab === 'staging' && <>
          <Button size="sm" variant="success" onClick={() => handle('approve')} disabled={loading !== null}>
            {isLoading('approve') ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCircle className="h-3 w-3" />}
            Approve
          </Button>
          <Button size="sm" variant="destructive" onClick={() => handle('reject')} disabled={loading !== null}>
            {isLoading('reject') ? <Loader2 className="h-3 w-3 animate-spin" /> : <XCircle className="h-3 w-3" />}
            Reject
          </Button>
        </>}

        {tab === 'approved' && <>
          <Button size="sm" variant="default" onClick={() => handle('publish')} disabled={loading !== null}>
            {isLoading('publish') ? <Loader2 className="h-3 w-3 animate-spin" /> : <Rocket className="h-3 w-3" />}
            Publish
          </Button>
          <Button size="sm" variant="destructive" onClick={() => handle('reject')} disabled={loading !== null}>
            {isLoading('reject') ? <Loader2 className="h-3 w-3 animate-spin" /> : <XCircle className="h-3 w-3" />}
            Reject
          </Button>
        </>}

        {tab === 'published' && (
          <Button size="sm" variant="secondary" onClick={() => handle('archive')} disabled={loading !== null}>
            {isLoading('archive') ? <Loader2 className="h-3 w-3 animate-spin" /> : <Archive className="h-3 w-3" />}
            Archive
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}

export default function ThemeManagementClient() {
  const [activeTab, setActiveTab] = useState<TabKey>('staging');
  const [themes, setThemes] = useState<Record<TabKey, Theme[]>>({ staging: [], approved: [], published: [] });
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    const [staging, approved, published] = await Promise.all([
      fetchByStatus('draft'),
      fetchByStatus('under_review'),
      fetchByStatus('published'),
    ]);
    setThemes({ staging, approved, published });
    setLoading(false);
  }, []);

  useEffect(() => { reload(); }, [reload]);

  const handleAction = async (themeId: string, action: string) => {
    const ok = await doAction(themeId, action);
    const labels: Record<string, string> = { approve: 'Theme approved.', reject: 'Theme rejected.', publish: 'Theme published.', archive: 'Theme archived.' };
    setAlert({ type: ok ? 'success' : 'error', msg: ok ? (labels[action] ?? 'Done.') : 'Action failed. Please try again.' });
    if (ok) await reload();
    setTimeout(() => setAlert(null), 3500);
  };

  const currentThemes = themes[activeTab];
  const tabDef = TABS.find(t => t.key === activeTab)!;

  return (
    <div className="tabs-shell">
      {/* Vertical tabs sidebar */}
      <div className="tabs-sidebar">
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-1 pb-2">Views</p>
        {TABS.map((tab) => (
          <button
            key={tab.key}
            className={cn('tab-btn', activeTab === tab.key && 'active')}
            onClick={() => setActiveTab(tab.key)}
          >
            <span className="flex items-center gap-2">
              {tab.icon}
              {tab.label}
            </span>
            <span className="tab-count">{themes[tab.key].length}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="tabs-content">
        {alert && (
          <Alert variant={alert.type === 'success' ? 'success' : 'destructive'} className="mb-4">
            {alert.type === 'success' ? <CheckCircle className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
            <AlertDescription>{alert.msg}</AlertDescription>
          </Alert>
        )}

        {loading ? (
          <div className="empty-state">
            <Loader2 className="h-8 w-8 animate-spin text-slate-300 mx-auto mb-3" />
            <div className="empty-title">Loading themes…</div>
          </div>
        ) : currentThemes.length === 0 ? (
          <div className="empty-state">
            <div className="mx-auto mb-4">{tabDef.emptyIcon}</div>
            <div className="empty-title">No {tabDef.label.toLowerCase()} themes</div>
            <div className="empty-desc">{tabDef.emptyMsg}</div>
          </div>
        ) : (
          <div className="themes-grid">
            {currentThemes.map((theme) => (
              <ThemeCard key={theme.id} theme={theme} tab={activeTab} onAction={handleAction} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
