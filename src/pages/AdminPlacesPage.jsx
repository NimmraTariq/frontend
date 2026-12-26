import { useEffect, useState } from 'react';
import { Edit3, MapPin, Plus, Search, Trash2, X } from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import { ConfirmModal } from '../components/ConfirmModal';
import { EmptyState, ErrorState, LoadingState } from '../components/EmptyState';
import { PriceBadge, TagPill } from '../components/Badges';

const EMPTY_FORM = {
  name: '',
  category_id: '',
  address: '',
  area: '',
  description: '',
  price_level: 'BUDGET',
  country_or_cuisine: '',
  taste_tag: '',
  opening_hours: '',
  contact_info: '',
  tagIds: [],
};

export function AdminPlacesPage() {
  const toast = useToast();
  const [places, setPlaces] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [q, setQ] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    Promise.all([api.categories.list(), api.tags.list()])
      .then(([cRes, tRes]) => {
        setCategories(cRes.data || []);
        setTags(tRes.data || []);
      })
      .catch(() => {});
  }, []);

  const loadPlaces = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.places.list({ q, category_id: catFilter, limit: 100 });
      setPlaces(res.data?.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(loadPlaces, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, catFilter]);

  const openAdd = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, category_id: categories[0]?.id ? String(categories[0].id) : '' });
    setFieldErrors({});
    setModalOpen(true);
  };

  const openEdit = (place) => {
    setEditing(place);
    setForm({
      name: place.name || '',
      category_id: String(place.category_id || ''),
      address: place.address || '',
      area: place.area || '',
      description: place.description || '',
      price_level: place.price_level || 'BUDGET',
      country_or_cuisine: place.country_or_cuisine || '',
      taste_tag: place.taste_tag || '',
      opening_hours: place.opening_hours || '',
      contact_info: place.contact_info || '',
      tagIds: (place.tags || []).map((t) => t.id),
    });
    setFieldErrors({});
    setModalOpen(true);
  };

  const toggleTag = (tagId) => {
    setForm((prev) => ({
      ...prev,
      tagIds: prev.tagIds.includes(tagId)
        ? prev.tagIds.filter((id) => id !== tagId)
        : [...prev.tagIds, tagId],
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFieldErrors({});
    try {
      const payload = {
        ...form,
        category_id: Number(form.category_id),
        country_or_cuisine: form.country_or_cuisine.trim() || null,
        taste_tag: form.taste_tag.trim() || null,
        opening_hours: form.opening_hours.trim() || null,
        contact_info: form.contact_info.trim() || null,
      };
      if (editing) {
        await api.places.update(editing.id, payload);
        toast.success('Place updated.');
      } else {
        await api.places.create(payload);
        toast.success('Place created.');
      }
      setModalOpen(false);
      loadPlaces();
    } catch (err) {
      if (err.errors) setFieldErrors(err.errors);
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.places.remove(deleteTarget.id);
      setPlaces((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      toast.success('Place deleted permanently.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleteTarget(null);
    }
  };

  const inputCls = (k) =>
    `w-full rounded-xl border px-3.5 py-2 text-sm outline-none ${
      fieldErrors[k] ? 'border-rose-400 focus:border-rose-500' : 'border-slate-300 focus:border-brand-600'
    }`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">Manage Places</h1>
          <p className="mt-1 text-sm text-slate-500">Full CRUDS management with M:N tag assignments.</p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-800"
        >
          <Plus className="h-4 w-4" />
          Add Place
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search places…"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm outline-none focus:border-brand-600"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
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
        <LoadingState label="Loading places…" />
      ) : error ? (
        <ErrorState message={error} onRetry={loadPlaces} />
      ) : places.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="No places found"
          description="Add a new Yogyakarta place to populate the guide."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Place</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Area</th>
                  <th className="px-5 py-3.5">Price</th>
                  <th className="px-5 py-3.5">Tags (M:N)</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {places.map((p) => (
                  <tr key={p.id} className="transition hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <p className="font-bold text-slate-900">{p.name}</p>
                      <p className="text-xs text-slate-500">{p.country_or_cuisine || '—'}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-700">{p.category?.name}</td>
                    <td className="px-5 py-4 text-slate-600">{p.area}</td>
                    <td className="px-5 py-4">
                      <PriceBadge level={p.price_level} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex max-w-[220px] flex-wrap gap-1">
                        {(p.tags || []).slice(0, 3).map((t) => (
                          <TagPill key={t.id} name={t.name} />
                        ))}
                        {(p.tags || []).length > 3 && (
                          <span className="text-[11px] font-medium text-slate-400">
                            +{p.tags.length - 3}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
                          title="Edit"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(p)}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="animate-fade-in max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-7">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-slate-900">
                {editing ? 'Edit Place' : 'Add New Place'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Name *</label>
                  <input
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    className={inputCls('name')}
                  />
                  {fieldErrors.name && <p className="mt-1 text-xs text-rose-600">{fieldErrors.name}</p>}
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Category *</label>
                  <select
                    value={form.category_id}
                    onChange={(e) => setForm((p) => ({ ...p, category_id: e.target.value }))}
                    className={inputCls('category_id')}
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.category_id && (
                    <p className="mt-1 text-xs text-rose-600">{fieldErrors.category_id}</p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-slate-700">Address *</label>
                  <input
                    value={form.address}
                    onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                    className={inputCls('address')}
                  />
                  {fieldErrors.address && <p className="mt-1 text-xs text-rose-600">{fieldErrors.address}</p>}
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Area *</label>
                  <input
                    value={form.area}
                    onChange={(e) => setForm((p) => ({ ...p, area: e.target.value }))}
                    className={inputCls('area')}
                  />
                  {fieldErrors.area && <p className="mt-1 text-xs text-rose-600">{fieldErrors.area}</p>}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Description *</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  className={inputCls('description')}
                />
                {fieldErrors.description && (
                  <p className="mt-1 text-xs text-rose-600">{fieldErrors.description}</p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Price Level *</label>
                  <select
                    value={form.price_level}
                    onChange={(e) => setForm((p) => ({ ...p, price_level: e.target.value }))}
                    className={inputCls('price_level')}
                  >
                    <option value="BUDGET">BUDGET</option>
                    <option value="MODERATE">MODERATE</option>
                    <option value="PREMIUM">PREMIUM</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Origin / Cuisine</label>
                  <input
                    value={form.country_or_cuisine}
                    onChange={(e) => setForm((p) => ({ ...p, country_or_cuisine: e.target.value }))}
                    className={inputCls('country_or_cuisine')}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Taste Tag</label>
                  <input
                    value={form.taste_tag}
                    onChange={(e) => setForm((p) => ({ ...p, taste_tag: e.target.value }))}
                    placeholder="spicy / sweet"
                    className={inputCls('taste_tag')}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Opening Hours</label>
                  <input
                    value={form.opening_hours}
                    onChange={(e) => setForm((p) => ({ ...p, opening_hours: e.target.value }))}
                    placeholder="08:00 - 21:00"
                    className={inputCls('opening_hours')}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Contact Info</label>
                  <input
                    value={form.contact_info}
                    onChange={(e) => setForm((p) => ({ ...p, contact_info: e.target.value }))}
                    placeholder="0812-xxxx-xxxx"
                    className={inputCls('contact_info')}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold text-slate-700">Tags (M:N)</label>
                <div className="flex flex-wrap gap-2">
                  {tags.map((t) => {
                    const checked = form.tagIds.includes(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => toggleTag(t.id)}
                        className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                          checked
                            ? 'border-brand-700 bg-brand-700 text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-brand-300'
                        }`}
                      >
                        #{t.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-brand-700 px-5 py-2 text-sm font-bold text-white hover:bg-brand-800 disabled:opacity-60"
                >
                  {saving ? 'Saving…' : editing ? 'Update Place' : 'Create Place'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete place permanently?"
        message={`Delete "${deleteTarget?.name}" from the local guide? Linked bookmarks will also be removed.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
