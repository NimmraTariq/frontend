import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  Compass,
  FolderKanban,
  Image as ImageIcon,
  Languages,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquareText,
  Sparkles,
  User,
  X,
  ExternalLink,
} from 'lucide-react';
import { api, API_BASE_URL } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { RoleBadge } from './Badges';

export function Layout() {
  const { user, isAdmin, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [apiStatus, setApiStatus] = useState('checking');

  useEffect(() => {
    let active = true;
    api
      .health()
      .then((res) => {
        if (!active) return;
        setApiStatus(res.data?.database === 'connected' ? 'online' : 'degraded');
      })
      .catch(() => {
        if (active) setApiStatus('offline');
      });
    return () => {
      active = false;
    };
  }, []);

  const navItems = isAdmin
    ? [
        { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
        { to: '/admin/places', label: 'Manage Places', icon: MapPin },
        { to: '/admin/taxonomy', label: 'Categories & Tags', icon: FolderKanban },
        { to: '/admin/media', label: 'Media Library', icon: ImageIcon },
        { to: '/guide', label: 'Preview Guide', icon: Compass },
        { to: '/profile', label: 'Profile', icon: User },
      ]
    : [
        { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
        { to: '/translator', label: 'AI Translator Chat', icon: Languages },
        { to: '/assistant', label: 'Ask AI & History', icon: Sparkles },
        { to: '/guide', label: 'Local Guide', icon: Compass },
        { to: '/bookmarks', label: 'Saved Bookmarks', icon: Bookmark },
        { to: '/profile', label: 'Profile', icon: User },
      ];

  const handleLogout = async () => {
    await logout();
    toast.info('You have been logged out.');
    navigate('/login', { replace: true });
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const statusConfig = {
    checking: { dot: 'bg-slate-400', text: 'Checking API…', cls: 'text-slate-600 bg-slate-100' },
    online: { dot: 'bg-emerald-500', text: 'API & DB Live', cls: 'text-emerald-700 bg-emerald-50 border border-emerald-200' },
    degraded: { dot: 'bg-amber-500', text: 'API Online (DB?)', cls: 'text-amber-700 bg-amber-50 border border-amber-200' },
    offline: { dot: 'bg-rose-500', text: 'API Offline', cls: 'text-rose-700 bg-rose-50 border border-rose-200' },
  }[apiStatus];

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex items-center justify-between px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-800 text-amber-200 shadow-md">
            <MessageSquareText className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-lg font-extrabold leading-none tracking-tight text-slate-900">
              Indo<span className="text-brand-700">Friendly</span>
            </p>
            <p className="mt-1 text-[11px] font-medium text-slate-500">
              {isAdmin ? 'Admin Console' : 'Student Companion'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 lg:hidden"
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Nav links */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                isActive
                  ? 'bg-brand-700 text-white shadow-sm shadow-brand-700/25'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`
            }
          >
            <Icon className="h-[18px] w-[18px] shrink-0" />
            <span className="truncate">{label}</span>
          </NavLink>
        ))}

        <div className="mt-6 border-t border-slate-100 pt-4">
          <a
            href={`${API_BASE_URL}/api-docs`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          >
            <ExternalLink className="h-4 w-4" />
            <span>Swagger API Docs</span>
          </a>
        </div>
      </nav>

      {/* User card */}
      <div className="border-t border-slate-100 p-3">
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-700 text-xs font-bold text-white">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900">{user?.name}</p>
            <p className="truncate text-[11px] text-slate-500">{user?.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-slate-200/80 bg-white lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative h-full w-68 max-w-[85vw] bg-white shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-md lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${statusConfig.cls}`}>
              <span className={`h-2 w-2 rounded-full ${statusConfig.dot}`} />
              <span>{statusConfig.text}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <RoleBadge role={user?.role} />
            {user?.home_country && (
              <span className="hidden rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 sm:inline-flex">
                {user.home_country}
              </span>
            )}
          </div>
        </header>

        <main className="animate-fade-in flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
