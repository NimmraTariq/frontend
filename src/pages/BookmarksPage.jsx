import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Compass, MapPin, Save, Search, Trash2 } from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import { ConfirmModal } from '../components/ConfirmModal';
import { EmptyState, ErrorState, LoadingState } from '../components/EmptyState';
import { PriceBadge } from '../components/Badges';

export function BookmarksPage() {
  const toast = useToast();
  const [bookmarks, setBookmarks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [q, setQ] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    api.categories.list().then((r) => setCategories(r.data || [])).catch(() => {});
  }, []);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.bookmarks.list({ q, category_id: categoryId });
      setBookmarks(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, categoryId]);

  const saveNote = async (id) => {
    try {
      const res = await api.bookmarks.update(id, { note: noteDraft });
      setBookmarks((prev) => prev.map((b) => (b.id === id ? res.data : b)));
      setEditingId(null);
      toast.success('Bookmark note updated.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.bookmarks.remove(deleteTarget.id);
      setBookmarks((prev) => prev.filter((b) => b.id !== deleteTarget.id));
      toast.success('Bookmark removed.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900">Saved Bookmarks</h1>
        <p className="mt-1 text-sm text-slate-500">Your personal list of favorite places around Yogyakarta.</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search saved places…"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm outline-none focus:border-brand-600"
          />
        </div>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-brand-600"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingState label="Loading bookmarks…" />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : bookmarks.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No bookmarks yet"
          description="Explore the Local Guide and tap the bookmark icon on any spot you want to remember."
          action={
            <Link
              to="/guide"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-4 py-2 text-sm font-bold text-white hover:bg-brand-800"
            >
              <Compass className="h-4 w-4" />
              Browse Local Guide
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {bookmarks.map((bm) => (
            <article key={bm.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase text-brand-700">
                    {bm.place?.category?.name}
                  </span>
                  <h3 className="mt-1 text-base font-bold text-slate-900">{bm.place?.name}</h3>
                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5" />
                    {bm.place?.area} · {bm.place?.address}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <PriceBadge level={bm.place?.price_level} />
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(bm)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    aria-label="Remove bookmark"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3">
                {editingId === bm.id ? (
                  <div className="space-y-2">
                    <textarea
                      rows={2}
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder="Add a reminder or favorite menu item…"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-600"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => saveNote(bm.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-brand-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-800"
                      >
                        <Save className="h-3.5 w-3.5" />
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs text-slate-500">
                      <span className="font-semibold text-slate-700">Note:</span> {bm.note || 'No note saved.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(bm.id);
                        setNoteDraft(bm.note || '');
                      }}
                      className="shrink-0 text-xs font-semibold text-brand-700 hover:text-brand-800"
                    >
                      {bm.note ? 'Edit' : 'Add note'}
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Remove bookmark?"
        message={`Remove "${deleteTarget?.place?.name}" from your saved bookmarks?`}
        confirmLabel="Remove"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
