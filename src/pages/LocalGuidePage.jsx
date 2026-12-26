import { useEffect, useState } from 'react';
import {
  Bookmark,
  Clock,
  Compass,
  MapPin,
  Phone,
  Search,
  Tag,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { api, resolveMediaUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { EmptyState, ErrorState, LoadingState } from '../components/EmptyState';
import { PriceBadge, TagPill } from '../components/Badges';

export function LocalGuidePage() {
  const { isStudent } = useAuth();
  const toast = useToast();

  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [places, setPlaces] = useState([]);
  const [mediaMap, setMediaMap] = useState(new Map());
  const [bookmarkedPlaceIds, setBookmarkedPlaceIds] = useState(new Map());

  const [q, setQ] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [priceLevel, setPriceLevel] = useState('');
  const [tagSlug, setTagSlug] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [detailPlace, setDetailPlace] = useState(null);

  useEffect(() => {
    Promise.all([
      api.categories.list(),
      api.tags.list(),
      api.media.list(),
      isStudent ? api.bookmarks.list() : Promise.resolve({ data: [] }),
    ])
      .then(([catRes, tagRes, mediaRes, bmRes]) => {
        setCategories(catRes.data || []);
        setTags(tagRes.data || []);
        const map = new Map();
        for (const m of mediaRes.data || []) {
          if (m.place_id && !map.has(m.place_id)) {
            map.set(m.place_id, m.public_url);
          }
        }
        setMediaMap(map);
        const bmMap = new Map();
        for (const b of bmRes.data || []) {
          bmMap.set(b.place_id, b.id);
        }
        setBookmarkedPlaceIds(bmMap);
      })
      .catch(() => {});
  }, [isStudent]);

  const fetchPlaces = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.places.list({
        q,
        category_id: categoryId,
        price_level: priceLevel,
        tag: tagSlug,
        limit: 100,
      });
      setPlaces(res.data?.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(fetchPlaces, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, categoryId, priceLevel, tagSlug]);

  const toggleBookmark = async (place, e) => {
    e?.stopPropagation();
    const existingId = bookmarkedPlaceIds.get(place.id);
    try {
      if (existingId) {
        await api.bookmarks.remove(existingId);
        setBookmarkedPlaceIds((prev) => {
          const next = new Map(prev);
          next.delete(place.id);
          return next;
        });
        toast.info('Removed from bookmarks.');
      } else {
        const res = await api.bookmarks.create({ place_id: place.id });
        setBookmarkedPlaceIds((prev) => {
          const next = new Map(prev);
          next.set(place.id, res.data.id);
          return next;
        });
        toast.success('Place saved to bookmarks!');
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  const clearFilters = () => {
    setQ('');
    setCategoryId('');
    setPriceLevel('');
    setTagSlug('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900">Yogyakarta Local Guide</h1>
        <p className="mt-1 text-sm text-slate-500">
          Curated budget groceries, imported essentials, cultural clothing, and international-friendly restaurants.
        </p>
      </div>

      {/* Category Chips */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategoryId('')}
          className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
            categoryId === ''
              ? 'bg-brand-700 text-white shadow-xs'
              : 'border border-slate-200 bg-white text-slate-700 hover:border-brand-300'
          }`}
        >
          All Categories
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategoryId(String(cat.id))}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
              categoryId === String(cat.id)
                ? 'bg-brand-700 text-white shadow-xs'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-brand-300'
            }`}
          >
            <span>{cat.name}</span>
            <span
              className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                categoryId === String(cat.id) ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-500'
              }`}
            >
              {cat.place_count ?? 0}
            </span>
          </button>
        ))}
      </div>

      {/* Search + Price + Tag filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, area, cuisine, or taste…"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm outline-none focus:border-brand-600"
          />
        </div>
        <select
          value={priceLevel}
          onChange={(e) => setPriceLevel(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-brand-600"
        >
          <option value="">All prices</option>
          <option value="BUDGET">Budget</option>
          <option value="MODERATE">Moderate</option>
          <option value="PREMIUM">Premium</option>
        </select>
        <select
          value={tagSlug}
          onChange={(e) => setTagSlug(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-brand-600"
        >
          <option value="">All tags</option>
          {tags.map((t) => (
            <option key={t.id} value={t.slug}>
              #{t.name}
            </option>
          ))}
        </select>
      </div>

      {/* Places Grid */}
      {loading ? (
        <LoadingState label="Finding places…" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchPlaces} />
      ) : places.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No matching places"
          description="Try removing a filter or searching with a different keyword."
          action={
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-xl bg-brand-700 px-4 py-2 text-sm font-bold text-white hover:bg-brand-800"
            >
              Reset filters
            </button>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {places.map((place) => {
            const thumb = mediaMap.get(place.id);
            const saved = bookmarkedPlaceIds.has(place.id);
            return (
              <article
                key={place.id}
                onClick={() => setDetailPlace(place)}
                className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
              >
                <div className="relative h-40 w-full overflow-hidden bg-gradient-to-br from-brand-700 via-teal-700 to-emerald-800">
                  {thumb ? (
                    <img
                      src={resolveMediaUrl(thumb)}
                      alt={place.name}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-white/25">
                      <MapPin className="h-14 w-14" />
                    </div>
                  )}
                  <div className="absolute top-3 left-3">
                    <PriceBadge level={place.price_level} />
                  </div>
                  {isStudent && (
                    <button
                      type="button"
                      onClick={(e) => toggleBookmark(place, e)}
                      className={`absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full shadow-sm backdrop-blur-sm transition ${
                        saved
                          ? 'bg-amber-400 text-slate-900'
                          : 'bg-white/90 text-slate-600 hover:bg-white hover:text-amber-600'
                      }`}
                      title={saved ? 'Remove bookmark' : 'Bookmark place'}
                    >
                      <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                    </button>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-brand-700">
                    {place.category?.name || 'Local Spot'}
                  </p>
                  <h3 className="mt-1 text-base font-bold text-slate-900 group-hover:text-brand-700">
                    {place.name}
                  </h3>
                  <p className="mt-1 flex items-center gap-1 text-xs font-medium text-slate-500">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    {place.area}
                    {place.country_or_cuisine ? ` · ${place.country_or_cuisine}` : ''}
                  </p>
                  <p className="mt-2 line-clamp-2 flex-1 text-sm text-slate-600">{place.description}</p>

                  {place.tags?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {place.tags.slice(0, 4).map((t) => (
                        <TagPill key={t.id} name={t.name} />
                      ))}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      {detailPlace && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => setDetailPlace(null)}
        >
          <div
            className="animate-fade-in max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-52 bg-gradient-to-br from-brand-700 to-emerald-800">
              {mediaMap.get(detailPlace.id) ? (
                <img
                  src={resolveMediaUrl(mediaMap.get(detailPlace.id))}
                  alt={detailPlace.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-white/25">
                  <Compass className="h-16 w-16" />
                </div>
              )}
              <button
                type="button"
                onClick={() => setDetailPlace(null)}
                className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-700 hover:bg-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wide text-brand-700">
                  {detailPlace.category?.name}
                </span>
                <PriceBadge level={detailPlace.price_level} />
              </div>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-slate-900">
                {detailPlace.name}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{detailPlace.description}</p>

              <dl className="mt-6 grid gap-3 rounded-2xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
                  <div>
                    <dt className="text-xs font-semibold text-slate-500">Address</dt>
                    <dd className="font-medium text-slate-800">
                      {detailPlace.address} ({detailPlace.area})
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
                  <div>
                    <dt className="text-xs font-semibold text-slate-500">Opening Hours</dt>
                    <dd className="font-medium text-slate-800">{detailPlace.opening_hours || 'Not listed'}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <UtensilsCrossed className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
                  <div>
                    <dt className="text-xs font-semibold text-slate-500">Origin / Cuisine & Taste</dt>
                    <dd className="font-medium text-slate-800">
                      {[detailPlace.country_or_cuisine, detailPlace.taste_tag].filter(Boolean).join(' · ') || '—'}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
                  <div>
                    <dt className="text-xs font-semibold text-slate-500">Contact</dt>
                    <dd className="font-medium text-slate-800">{detailPlace.contact_info || 'Not listed'}</dd>
                  </div>
                </div>
              </dl>

              {detailPlace.tags?.length > 0 && (
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <Tag className="h-4 w-4 text-slate-400" />
                  {detailPlace.tags.map((t) => (
                    <TagPill key={t.id} name={t.name} />
                  ))}
                </div>
              )}

              {isStudent && (
                <div className="mt-6 flex justify-end">
                  <button
                    type="button"
                    onClick={() => toggleBookmark(detailPlace)}
                    className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition ${
                      bookmarkedPlaceIds.has(detailPlace.id)
                        ? 'bg-amber-400 text-slate-900 hover:bg-amber-300'
                        : 'bg-brand-700 text-white hover:bg-brand-800'
                    }`}
                  >
                    <Bookmark className={`h-4 w-4 ${bookmarkedPlaceIds.has(detailPlace.id) ? 'fill-current' : ''}`} />
                    {bookmarkedPlaceIds.has(detailPlace.id) ? 'Bookmarked' : 'Save Bookmark'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
