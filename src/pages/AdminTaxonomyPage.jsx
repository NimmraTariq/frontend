import { useEffect, useState } from 'react';
import { Edit3, FolderKanban, Plus, Tag, Trash2, X } from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import { ConfirmModal } from '../components/ConfirmModal';
import { LoadingState } from '../components/EmptyState';

export function AdminTaxonomyPage() {
  const toast = useToast();
  const [tab, setTab] = useState('categories');
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);

  const [catModal, setCatModal] = useState(null); // null | { mode, item }
  const [catForm, setCatForm] = useState({ name: '', group_type: 'GROCERY', description: '' });

  const [tagModal, setTagModal] = useState(null);
  const [tagForm, setTagForm] = useState({ name: '', slug: '' });

  const [deleteTarget, setDeleteTarget] = useState(null); // { type, item }

  const loadAll = async () => {
    setLoading(true);
    try {
      const [cRes, tRes] = await Promise.all([api.categories.list(), api.tags.list()]);
      setCategories(cRes.data || []);
      setTags(tRes.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveCategory = async (e) => {
    e.preventDefault();
    try {
      if (catModal?.item) {
        await api.categories.update(catModal.item.id, catForm);
        toast.success('Category updated.');
      } else {
        await api.categories.create(catForm);
        toast.success('Category created.');
      }
      setCatModal(null);
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const saveTag = async (e) => {
    e.preventDefault();
    try {
      const payload = { name: tagForm.name.trim() };
      if (tagForm.slug.trim()) payload.slug = tagForm.slug.trim().toLowerCase();
      if (tagModal?.item) {
        await api.tags.update(tagModal.item.id, payload);
        toast.success('Tag updated.');
      } else {
        await api.tags.create(payload);
        toast.success('Tag created.');
      }
      setTagModal(null);
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.type === 'category') {
        await api.categories.remove(deleteTarget.item.id);
        toast.success('Category deleted.');
      } else {
        await api.tags.remove(deleteTarget.item.id);
        toast.success('Tag deleted.');
      }
      loadAll();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">Categories & Tags</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage 1:N Categories (RESTRICT delete) and M:N Tags (CASCADE place_tags).
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (tab === 'categories') {
              setCatForm({ name: '', group_type: 'GROCERY', description: '' });
              setCatModal({ mode: 'create', item: null });
            } else {
              setTagForm({ name: '', slug: '' });
              setTagModal({ mode: 'create', item: null });
            }
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-800"
        >
          <Plus className="h-4 w-4" />
          Add {tab === 'categories' ? 'Category' : 'Tag'}
        </button>
      </div>

      {/* Tabs */}
      <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
        <button
          type="button"
          onClick={() => setTab('categories')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition ${
            tab === 'categories' ? 'bg-brand-700 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FolderKanban className="h-4 w-4" />
          Categories ({categories.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('tags')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition ${
            tab === 'tags' ? 'bg-brand-700 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Tag className="h-4 w-4" />
          Tags ({tags.length})
        </button>
      </div>

      {loading ? (
        <LoadingState label="Loading taxonomy…" />
      ) : tab === 'categories' ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <div key={c.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-start justify-between gap-2">
                <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-700">
                  {c.group_type}
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setCatForm({ name: c.name, group_type: c.group_type, description: c.description });
                      setCatModal({ mode: 'edit', item: c });
                    }}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-brand-700"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget({ type: 'category', item: c })}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <h3 className="mt-3 text-base font-bold text-slate-900">{c.name}</h3>
              <p className="mt-1 flex-1 text-sm text-slate-500">{c.description}</p>
              <p className="mt-4 text-xs font-semibold text-slate-600">
                {c.place_count ?? 0} linked place(s)
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {tags.map((t) => (
            <div
              key={t.id}
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-xs"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900">#{t.name}</p>
                <p className="truncate text-xs text-slate-400">{t.slug}</p>
              </div>
              <div className="flex shrink-0 gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setTagForm({ name: t.name, slug: t.slug });
                    setTagModal({ mode: 'edit', item: t });
                  }}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-brand-700"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget({ type: 'tag', item: t })}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Category Modal */}
      {catModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="animate-fade-in w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                {catModal.item ? 'Edit Category' : 'Add Category'}
              </h3>
              <button type="button" onClick={() => setCatModal(null)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={saveCategory} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Name</label>
                <input
                  required
                  value={catForm.name}
                  onChange={(e) => setCatForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Group Type</label>
                <select
                  value={catForm.group_type}
                  onChange={(e) => setCatForm((p) => ({ ...p, group_type: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                >
                  <option value="GROCERY">GROCERY</option>
                  <option value="CLOTHING">CLOTHING</option>
                  <option value="RESTAURANT">RESTAURANT</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Description</label>
                <textarea
                  required
                  rows={3}
                  value={catForm.description}
                  onChange={(e) => setCatForm((p) => ({ ...p, description: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCatModal(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-brand-700 px-4 py-2 text-sm font-bold text-white hover:bg-brand-800"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tag Modal */}
      {tagModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="animate-fade-in w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                {tagModal.item ? 'Edit Tag' : 'Add Tag'}
              </h3>
              <button type="button" onClick={() => setTagModal(null)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={saveTag} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Tag Name</label>
                <input
                  required
                  value={tagForm.name}
                  onChange={(e) => setTagForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="24 Hours"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Slug <span className="font-normal text-slate-400">(optional, auto-generated)</span>
                </label>
                <input
                  value={tagForm.slug}
                  onChange={(e) => setTagForm((p) => ({ ...p, slug: e.target.value }))}
                  placeholder="24-hours"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setTagModal(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-brand-700 px-4 py-2 text-sm font-bold text-white hover:bg-brand-800"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.type}?`}
        message={
          deleteTarget?.type === 'category'
            ? `Delete "${deleteTarget?.item?.name}"? Categories with linked places cannot be deleted (ON DELETE RESTRICT).`
            : `Delete tag "#${deleteTarget?.item?.name}"? Links in place_tags will cascade.`
        }
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
