import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import type { Category, ProjectComment, SiteSettings } from '../types';
import { DEFAULT_SITE_SETTINGS } from '../utils/demoData';

export function AdminReviews() {
  const [comments, setComments] = useState<ProjectComment[]>([]);

  async function load() {
    const res = await apiRequest<{ comments: ProjectComment[] }>('/admin/comments');
    setComments(res.comments || []);
  }

  useEffect(() => {
    load().catch(() => {});
  }, []);

  async function moderate(commentId: string, status: 'approved' | 'hidden') {
    await apiRequest(`/admin/comments/${commentId}`, {
      method: 'PUT',
      body: JSON.stringify({ moderationStatus: status }),
    });
    load();
  }

  async function remove(commentId: string) {
    if (!window.confirm('Delete this comment permanently?')) return;
    await apiRequest(`/admin/comments/${commentId}`, { method: 'DELETE' });
    load();
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="font-serif text-3xl font-semibold text-[#2C2520]">Reviews & Comments Moderation</h1>
      <div className="space-y-3">
        {comments.map((c) => (
          <div key={c.commentId} className="rounded-2xl border border-[#E6DDD0] bg-white p-5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-[#2C2520]">{c.clientName} • Project: {c.projectId}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => moderate(c.commentId, c.moderationStatus === 'approved' ? 'hidden' : 'approved')}
                  className="rounded-lg border border-[#E6DDD0] px-3 py-1 font-semibold"
                >
                  {c.moderationStatus === 'approved' ? 'Hide' : 'Approve'}
                </button>
                <button type="button" onClick={() => remove(c.commentId)} className="text-rose-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <p className="mt-2 text-sm text-[#2C2520]">{c.comment}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  async function load() {
    const res = await apiRequest<{ categories: Category[] }>('/public/categories');
    setCategories(res.categories || []);
  }

  useEffect(() => {
    load().catch(() => {});
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    await apiRequest('/admin/categories', {
      method: 'POST',
      body: JSON.stringify({ categoryName: name.trim(), description: description.trim() }),
    });
    setName('');
    setDescription('');
    load();
  }

  async function handleDelete(categoryId: string) {
    if (!window.confirm('Delete this category?')) return;
    await apiRequest(`/admin/categories/${categoryId}`, { method: 'DELETE' });
    load();
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="font-serif text-3xl font-semibold text-[#2C2520]">Service Categories</h1>

      <form onSubmit={handleAdd} className="grid gap-3 rounded-2xl border border-[#E6DDD0] bg-white p-5 sm:grid-cols-3">
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Category Name"
          className="rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-3.5 py-2 text-xs"
        />
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short description"
          className="rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-3.5 py-2 text-xs"
        />
        <button type="submit" className="rounded-xl bg-[#8B6F47] px-4 py-2 text-xs font-semibold text-white">
          Add Category
        </button>
      </form>

      <div className="grid gap-3 sm:grid-cols-2">
        {categories.map((c) => (
          <div key={c.categoryId} className="flex items-start justify-between rounded-2xl border border-[#E6DDD0] bg-white p-4">
            <div>
              <h3 className="font-semibold text-sm text-[#2C2520]">{c.categoryName}</h3>
              <p className="text-xs text-[#6E655E] mt-1">{c.description}</p>
            </div>
            <button type="button" onClick={() => handleDelete(c.categoryId)} className="text-rose-600">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminWebsiteContent() {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    apiRequest<SiteSettings>('/public/site-settings').then(setSettings).catch(() => {});
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    await apiRequest('/admin/site-settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <div className="max-w-3xl space-y-6 animate-fade-in">
      <h1 className="font-serif text-3xl font-semibold text-[#2C2520]">Website Content</h1>
      {saved && <p className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">Content saved to Firestore.</p>}
      <form onSubmit={handleSave} className="space-y-4 rounded-2xl border border-[#E6DDD0] bg-white p-6">
        {(['tagline', 'aboutIntro', 'vision', 'mission', 'workApproach', 'qualityPromise', 'phone', 'email', 'workingHours'] as const).map((field) => (
          <div key={field}>
            <label className="block text-xs font-semibold capitalize mb-1">{field}</label>
            <textarea
              rows={field.length > 8 ? 3 : 1}
              value={String(settings[field] || '')}
              onChange={(e) => setSettings({ ...settings, [field]: e.target.value })}
              className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-3.5 py-2 text-xs"
            />
          </div>
        ))}
        <button type="submit" className="rounded-xl bg-[#8B6F47] px-6 py-2.5 text-xs font-semibold text-white">
          Save Website Content
        </button>
      </form>
    </div>
  );
}

export function AdminProfilePage() {
  const { profile, refreshProfile } = useAuth();
  const [name, setName] = useState(profile?.name || '');
  const [email, setEmail] = useState(profile?.email || '');
  const [msg, setMsg] = useState('');

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    await apiRequest('/client/profile', {
      method: 'PUT',
      body: JSON.stringify({ name, email }),
    });
    await refreshProfile();
    setMsg('Admin profile updated.');
  }

  return (
    <div className="max-w-xl space-y-5 animate-fade-in">
      <h1 className="font-serif text-3xl font-semibold text-[#2C2520]">Admin Profile</h1>
      {msg && <p className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">{msg}</p>}
      <form onSubmit={handleSave} className="space-y-4 rounded-2xl border border-[#E6DDD0] bg-white p-6">
        <div>
          <label className="block text-xs font-semibold mb-1">Full Name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border border-[#E6DDD0] px-3.5 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-[#E6DDD0] px-3.5 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Authenticated Mobile (Locked)</label>
          <input disabled value={profile?.phoneNumber || ''} className="w-full rounded-xl border border-[#E6DDD0] bg-[#F2EDE4] px-3.5 py-2 text-sm text-[#6E655E]" />
        </div>
        <button type="submit" className="rounded-xl bg-[#8B6F47] px-5 py-2.5 text-xs font-semibold text-white">
          Save Profile
        </button>
      </form>
    </div>
  );
}

export function AdminSettingsAndLogs() {
  const [logs, setLogs] = useState<Array<{ logId: string; adminUid: string; action: string; targetType: string; targetId: string; createdAt: string }>>([]);

  useEffect(() => {
    apiRequest<{ logs: typeof logs }>('/admin/logs')
      .then((res) => setLogs(res.logs || []))
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="font-serif text-3xl font-semibold text-[#2C2520]">Settings & Audit Logs</h1>
      <div className="rounded-2xl border border-[#E6DDD0] bg-white p-6">
        <h2 className="font-serif text-xl font-semibold text-[#2C2520] mb-4">Admin Activity Audit Log</h2>
        <div className="space-y-2 text-xs">
          {logs.length === 0 ? (
            <p className="text-[#6E655E]">No audit logs recorded yet.</p>
          ) : (
            logs.map((l) => (
              <div key={l.logId} className="flex flex-wrap justify-between border-b border-[#F2EDE4] py-2">
                <span>
                  <strong>{l.action}</strong> on {l.targetType} (<code>{l.targetId}</code>) by {l.adminUid}
                </span>
                <span className="text-[#6E655E]">{new Date(l.createdAt).toLocaleString('en-IN')}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
