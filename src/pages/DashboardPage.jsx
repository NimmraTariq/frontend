import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  Compass,
  FolderKanban,
  Image as ImageIcon,
  Languages,
  MapPin,
  Sparkles,
  Tag,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { LoadingState } from '../components/EmptyState';

export function DashboardPage() {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        if (isAdmin) {
          const [cats, tags, places, media] = await Promise.all([
            api.categories.list(),
            api.tags.list(),
            api.places.list({ limit: 100 }),
            api.media.list(),
          ]);
          if (active) {
            setStats({
              categories: cats.data?.length || 0,
              tags: tags.data?.length || 0,
              places: places.data?.total ?? places.data?.items?.length ?? 0,
              media: media.data?.length || 0,
            });
          }
        } else {
          const [places, bookmarks, history, chats] = await Promise.all([
            api.places.list({ limit: 1 }),
            api.bookmarks.list(),
            api.ai.history(),
            api.chat.listSessions(),
          ]);
          if (active) {
            setStats({
              places: places.data?.total ?? places.data?.items?.length ?? 0,
              bookmarks: bookmarks.data?.length || 0,
              history: history.data?.length || 0,
              chats: chats.data?.length || 0,
            });
          }
        }
      } catch {
        if (active) setStats({});
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [isAdmin]);

  const cards = isAdmin
    ? [
        { label: 'Curated Places', value: stats?.places ?? '—', icon: MapPin, color: 'bg-brand-50 text-brand-700', to: '/admin/places' },
        { label: 'Categories', value: stats?.categories ?? '—', icon: FolderKanban, color: 'bg-amber-50 text-amber-700', to: '/admin/taxonomy' },
        { label: 'Tags (M:N)', value: stats?.tags ?? '—', icon: Tag, color: 'bg-indigo-50 text-indigo-700', to: '/admin/taxonomy' },
        { label: 'Media Files', value: stats?.media ?? '—', icon: ImageIcon, color: 'bg-rose-50 text-rose-700', to: '/admin/media' },
      ]
    : [
        { label: 'Translator Chats', value: stats?.chats ?? '—', icon: Languages, color: 'bg-brand-50 text-brand-700', to: '/translator' },
        { label: 'AI Q&A History', value: stats?.history ?? '—', icon: Sparkles, color: 'bg-amber-50 text-amber-700', to: '/assistant' },
        { label: 'Guide Places', value: stats?.places ?? '—', icon: Compass, color: 'bg-indigo-50 text-indigo-700', to: '/guide' },
        { label: 'Saved Bookmarks', value: stats?.bookmarks ?? '—', icon: Bookmark, color: 'bg-rose-50 text-rose-700', to: '/bookmarks' },
      ];

  const quickActions = isAdmin
    ? [
        { title: 'Manage Places', desc: 'Add, edit, delete curated places and link M:N tags.', to: '/admin/places', icon: MapPin },
        { title: 'Categories & Tags', desc: 'Maintain guide taxonomy and dynamic place counts.', to: '/admin/taxonomy', icon: FolderKanban },
        { title: 'Upload Place Photos', desc: 'Upload JPEG, PNG, or WEBP images to Supabase Storage.', to: '/admin/media', icon: ImageIcon },
      ]
    : [
        { title: 'Open AI Translator Chat', desc: 'Multi-turn casual, formal & culture buddy translations.', to: '/translator', icon: Languages },
        { title: 'Ask AI & Export History', desc: 'Get cultural tips, add personal notes, and export .txt.', to: '/assistant', icon: Sparkles },
        { title: 'Explore Yogyakarta Guide', desc: 'Filter groceries, clothing & food by price and tags.', to: '/guide', icon: Compass },
      ];

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="hero-pattern overflow-hidden rounded-3xl p-7 text-white shadow-lg sm:p-9">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-amber-200 backdrop-blur-sm">
          {isAdmin ? 'Administrator Dashboard' : 'Welcome back'}
        </span>
        <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          Halo, {user?.name?.split(' ')[0] || 'Friend'}!
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-teal-100 sm:text-base">
          {isAdmin
            ? 'Manage Yogyakarta local guide data, M:N categories and tags, and uploaded media assets powering the IndoFriendly platform.'
            : 'Ready to practice everyday Bahasa Indonesia or find your next favorite spot around Yogyakarta?'}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to={isAdmin ? '/admin/places' : '/translator'}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-900 shadow-sm transition hover:bg-amber-300"
          >
            {isAdmin ? 'Manage Places' : 'Start AI Translator Chat'}
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/guide"
            className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
          >
            Browse Local Guide
          </Link>
        </div>
      </section>

      {/* Stat Cards */}
      {loading ? (
        <LoadingState label="Loading workspace metrics…" />
      ) : (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map(({ label, value, icon: Icon, color, to }) => (
            <Link
              key={label}
              to={to}
              className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${color}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-brand-600" />
              </div>
              <p className="mt-4 font-display text-3xl font-extrabold text-slate-900">{value}</p>
              <p className="mt-1 text-sm font-medium text-slate-500">{label}</p>
            </Link>
          ))}
        </section>
      )}

      {/* Quick Actions */}
      <section>
        <h2 className="font-display text-lg font-bold text-slate-900">Quick Actions</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {quickActions.map(({ title, desc, to, icon: Icon }) => (
            <Link
              key={title}
              to={to}
              className="group flex flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs transition hover:border-brand-300 hover:shadow-md"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-700 text-white">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900 group-hover:text-brand-700">
                {title}
              </h3>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-slate-500">{desc}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
                Open <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
