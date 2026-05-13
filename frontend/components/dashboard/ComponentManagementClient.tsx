'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  CheckCircle, XCircle, Zap, ZapOff, Archive, Loader2,
  Inbox, ListChecks, Plus, X, Tag, Pencil, Check, Eye,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

interface Category {
  id: string; name: string; slug: string; description: string; component_count: number;
}
interface Component {
  id: string; type_key: string; display_name: string; description: string; status: string;
  category: string | null; category_name: string | null; generation_prompt: string | null;
  ai_model_used: string | null; preview_image_url: string | null;
  props_schema: Record<string, unknown> | null; created_at: string;
}
type TabKey = 'staging' | 'approved' | 'exposed';

const TABS: { key: TabKey; label: string; icon: React.ReactNode; emptyIcon: React.ReactNode; desc: string }[] = [
  { key: 'staging', label: 'Staging', icon: <Inbox className="h-3.5 w-3.5" />, emptyIcon: <Inbox className="h-10 w-10 text-slate-300" />, desc: 'New components pushed by the AI agent awaiting review.' },
  { key: 'approved', label: 'Approved', icon: <ListChecks className="h-3.5 w-3.5" />, emptyIcon: <ListChecks className="h-10 w-10 text-slate-300" />, desc: 'Reviewed and approved. Mark as Exposed to make available for AI.' },
  { key: 'exposed', label: 'Exposed', icon: <Zap className="h-3.5 w-3.5" />, emptyIcon: <Zap className="h-10 w-10 text-slate-300" />, desc: 'Active and visible to AI agents for theme generation.' },
];

async function apiGet<T>(url: string): Promise<T> {
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) return [] as unknown as T;
  const data = await res.json();
  return Array.isArray(data) ? data : (data.results ?? data);
}

/* ══════════════════════════════════════════════════════════════
   CategoryManager — self-contained, no remount trick
══════════════════════════════════════════════════════════════ */
function CategoryManager() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState('');
  const [adding, setAdding] = useState(false);
  const [editSlug, setEditSlug] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [deletingSlug, setDeletingSlug] = useState<string | null>(null);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    const data = await apiGet<Category[]>('/api/categories');
    setCategories(data);
    setLoading(false);
  }, []);

  useEffect(() => { loadCategories(); }, [loadCategories]);

  const addCategory = async () => {
    if (!newName.trim()) return;
    setAdding(true);
    await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName.trim() }),
    });
    setNewName('');
    await loadCategories();
    setAdding(false);
  };

  const startEdit = (cat: Category) => { setEditSlug(cat.slug); setEditName(cat.name); };
  const cancelEdit = () => { setEditSlug(null); setEditName(''); };

  const saveEdit = async (slug: string) => {
    if (!editName.trim()) return;
    await fetch(`/api/categories/${slug}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: editName.trim() }),
    });
    setEditSlug(null);
    await loadCategories();
  };

  const deleteCategory = async (slug: string) => {
    setDeletingSlug(slug);
    await fetch(`/api/categories/${slug}`, { method: 'DELETE' });
    await loadCategories();
    setDeletingSlug(null);
  };

  return (
    <div className="border border-slate-200 rounded-lg bg-white mb-6 overflow-hidden">
      {/* Header with add form */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-100 bg-slate-50">
        <Tag className="h-4 w-4 text-violet-500 shrink-0" />
        <span className="text-sm font-semibold text-slate-700 flex-1">Categories</span>
        <Input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addCategory()}
          placeholder="New category name…"
          className="h-7 text-sm w-44"
        />
        <Button size="sm" className="h-7 px-2.5" onClick={addCategory} disabled={adding || !newName.trim()}>
          {adding ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3 w-3" />}
          Add
        </Button>
      </div>

      {/* Category list */}
      {loading ? (
        <div className="px-4 py-6 text-center"><Loader2 className="h-5 w-5 animate-spin text-slate-300 mx-auto" /></div>
      ) : categories.length === 0 ? (
        <div className="px-4 py-5 text-center text-sm text-slate-400">No categories yet. Add one above.</div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {categories.map((cat) => (
            <li key={cat.slug} className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 transition-colors">
              {editSlug === cat.slug ? (
                <div className="flex items-center gap-2 flex-1">
                  <Input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') saveEdit(cat.slug); if (e.key === 'Escape') cancelEdit(); }}
                    className="h-7 text-sm flex-1"
                    autoFocus
                  />
                  <Button size="sm" variant="success" className="h-7 px-2" onClick={() => saveEdit(cat.slug)}>
                    <Check className="h-3 w-3" />
                  </Button>
                  <Button size="sm" variant="ghost" className="h-7 px-2" onClick={cancelEdit}>
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ) : (
                <>
                  <div className="flex-1 min-w-0">
                    <span className="font-medium text-sm text-slate-900">{cat.name}</span>
                    <span className="text-xs text-slate-400 ml-2">/{cat.slug}</span>
                  </div>
                  <Badge variant="secondary" className="text-[10px] shrink-0">
                    {cat.component_count} {cat.component_count === 1 ? 'component' : 'components'}
                  </Badge>
                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-slate-400 hover:text-violet-600" onClick={() => startEdit(cat)}>
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-slate-400 hover:text-red-500" onClick={() => deleteCategory(cat.slug)} disabled={deletingSlug === cat.slug}>
                    {deletingSlug === cat.slug ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <X className="h-3.5 w-3.5" />}
                  </Button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   ComponentDetailDialog
══════════════════════════════════════════════════════════════ */
function ComponentDetailDialog({ component, open, onClose }: { component: Component | null; open: boolean; onClose: () => void }) {
  if (!component) return null;
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base">{component.display_name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 text-sm">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Type Key</p>
              <p className="font-mono text-violet-600 text-xs">{component.type_key}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Status</p>
              <Badge variant={component.status === 'staging' ? 'staging' : component.status === 'approved' ? 'approved' : 'exposed'} className="text-[10px]">{component.status}</Badge>
            </div>
            {component.category_name && (
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Category</p>
                <p className="text-slate-700">{component.category_name}</p>
              </div>
            )}
            {component.ai_model_used && (
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">AI Model</p>
                <p className="text-slate-700">{component.ai_model_used}</p>
              </div>
            )}
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Added</p>
              <p className="text-slate-700">{new Date(component.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
            </div>
          </div>

          {component.description && (
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Description</p>
              <p className="text-slate-700 leading-relaxed">{component.description}</p>
            </div>
          )}

          {component.generation_prompt && (
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Generation Prompt</p>
              <p className="text-slate-600 italic leading-relaxed text-xs">{component.generation_prompt}</p>
            </div>
          )}

          {component.props_schema && (
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Props Schema</p>
              <pre className="overflow-auto max-h-48 text-xs bg-slate-50 border border-slate-200 p-3 rounded-md text-slate-700">
                {JSON.stringify(component.props_schema, null, 2)}
              </pre>
            </div>
          )}

          {component.preview_image_url && (
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Preview</p>
              <img src={component.preview_image_url} alt={component.display_name} className="rounded border border-slate-200 w-full object-cover max-h-40" />
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* ══════════════════════════════════════════════════════════════
   ComponentCard
══════════════════════════════════════════════════════════════ */
function ComponentCard({ component, tab, onAction }: { component: Component; tab: TabKey; onAction: (id: string, action: string) => void }) {
  const [loading, setLoading] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const handle = async (action: string) => { setLoading(action); await onAction(component.id, action); setLoading(null); };

  return (
    <>
      <ComponentDetailDialog component={component} open={detailOpen} onClose={() => setDetailOpen(false)} />
      <Card className="flex flex-col hover:border-violet-200 hover:shadow-md transition-all">
        <CardContent className="pt-4 pb-2 flex-1">
          <div className="flex items-start justify-between gap-2 mb-1">
            <p className="font-semibold text-sm text-slate-900 leading-snug">{component.display_name}</p>
            <Badge variant={component.status === 'staging' ? 'staging' : component.status === 'approved' ? 'approved' : 'exposed'} className="shrink-0 text-[10px]">{component.status}</Badge>
          </div>
          <p className="text-[11px] font-mono text-violet-500 mb-1.5">{component.type_key}</p>
          {component.category_name && (
            <p className="text-xs text-slate-500 mb-1.5 flex items-center gap-1"><Tag className="h-3 w-3" />{component.category_name}</p>
          )}
          {component.description && <p className="text-xs text-slate-500 line-clamp-2">{component.description}</p>}
        </CardContent>
        <CardFooter className="pt-0 pb-3 gap-1.5 flex-wrap">
          <Button size="sm" variant="outline" onClick={() => setDetailOpen(true)}>
            <Eye className="h-3 w-3" /> Details
          </Button>
          {tab === 'staging' && <>
            <Button size="sm" variant="success" onClick={() => handle('approve')} disabled={loading !== null}>{loading === 'approve' ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCircle className="h-3 w-3" />} Approve</Button>
            <Button size="sm" variant="destructive" onClick={() => handle('archive')} disabled={loading !== null}>{loading === 'archive' ? <Loader2 className="h-3 w-3 animate-spin" /> : <Archive className="h-3 w-3" />} Reject</Button>
          </>}
          {tab === 'approved' && <>
            <Button size="sm" onClick={() => handle('expose')} disabled={loading !== null}>{loading === 'expose' ? <Loader2 className="h-3 w-3 animate-spin" /> : <Zap className="h-3 w-3" />} Expose</Button>
            <Button size="sm" variant="destructive" onClick={() => handle('archive')} disabled={loading !== null}>{loading === 'archive' ? <Loader2 className="h-3 w-3 animate-spin" /> : <Archive className="h-3 w-3" />} Archive</Button>
          </>}
          {tab === 'exposed' && <>
            <Button size="sm" variant="secondary" onClick={() => handle('unexpose')} disabled={loading !== null}>{loading === 'unexpose' ? <Loader2 className="h-3 w-3 animate-spin" /> : <ZapOff className="h-3 w-3" />} Unexpose</Button>
            <Button size="sm" variant="destructive" onClick={() => handle('archive')} disabled={loading !== null}>{loading === 'archive' ? <Loader2 className="h-3 w-3 animate-spin" /> : <Archive className="h-3 w-3" />} Archive</Button>
          </>}
        </CardFooter>
      </Card>
    </>
  );
}

/* ══════════════════════════════════════════════════════════════
   Main Export
══════════════════════════════════════════════════════════════ */
export default function ComponentManagementClient() {
  const [activeTab, setActiveTab] = useState<TabKey>('staging');
  const [components, setComponents] = useState<Record<TabKey, Component[]>>({ staging: [], approved: [], exposed: [] });
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    const [staging, approved, exposed] = await Promise.all([
      apiGet<Component[]>('/api/components?status=staging'),
      apiGet<Component[]>('/api/components?status=approved'),
      apiGet<Component[]>('/api/components?status=exposed'),
    ]);
    setComponents({ staging, approved, exposed });
    setLoading(false);
  }, []);

  useEffect(() => { reload(); }, [reload]);

  const handleAction = async (componentId: string, action: string) => {
    const res = await fetch(`/api/components/${componentId}/${action}`, { method: 'POST' });
    const labels: Record<string, string> = { approve: 'Component approved.', expose: 'Component exposed to AI.', unexpose: 'Component unexposed.', archive: 'Component archived.' };
    setAlert({ type: res.ok ? 'success' : 'error', msg: res.ok ? (labels[action] ?? 'Done.') : 'Action failed. Please try again.' });
    if (res.ok) await reload();
    setTimeout(() => setAlert(null), 3500);
  };

  const currentComponents = components[activeTab];
  const tabDef = TABS.find(t => t.key === activeTab)!;

  return (
    <div>
      <CategoryManager />

      <div className="tabs-shell">
        <div className="tabs-sidebar">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-1 pb-2">Views</p>
          {TABS.map((tab) => (
            <button key={tab.key} className={cn('tab-btn', activeTab === tab.key && 'active')} onClick={() => setActiveTab(tab.key)}>
              <span className="flex items-center gap-2">{tab.icon}{tab.label}</span>
              <span className="tab-count">{components[tab.key].length}</span>
            </button>
          ))}
        </div>

        <div className="tabs-content">
          {alert && (
            <Alert variant={alert.type === 'success' ? 'success' : 'destructive'} className="mb-4">
              {alert.type === 'success' ? <CheckCircle className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
              <AlertDescription>{alert.msg}</AlertDescription>
            </Alert>
          )}
          <p className="text-xs text-slate-400 mb-4">{tabDef.desc}</p>
          {loading ? (
            <div className="empty-state"><Loader2 className="h-8 w-8 animate-spin text-slate-300 mx-auto mb-3" /><div className="empty-title">Loading…</div></div>
          ) : currentComponents.length === 0 ? (
            <div className="empty-state"><div className="mx-auto mb-4">{tabDef.emptyIcon}</div><div className="empty-title">No {tabDef.label.toLowerCase()} components</div><div className="empty-desc">{tabDef.desc}</div></div>
          ) : (
            <div className="themes-grid">
              {currentComponents.map((comp) => <ComponentCard key={comp.id} component={comp} tab={activeTab} onAction={handleAction} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
