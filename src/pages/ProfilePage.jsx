import { useNavigate } from 'react-router-dom';
import { Calendar, Globe, LogOut, Mail, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { RoleBadge } from '../components/Badges';

export function ProfilePage() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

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

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900">Your Profile</h1>
        <p className="mt-1 text-sm text-slate-500">Account details fetched live from `GET /api/v1/me`.</p>
      </div>

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
        <div className="hero-pattern h-28" />
        <div className="px-6 pb-8 sm:px-8">
          <div className="-mt-12 flex flex-wrap items-end justify-between gap-4">
            <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-brand-700 font-display text-2xl font-extrabold text-white shadow-md">
              {initials}
            </div>
            <RoleBadge role={user?.role} />
          </div>

          <h2 className="mt-4 font-display text-2xl font-extrabold text-slate-900">{user?.name}</h2>
          <p className="text-sm text-slate-500">{user?.email}</p>

          <dl className="mt-6 grid gap-4 rounded-2xl bg-slate-50 p-5 text-sm sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <User className="mt-0.5 h-4 w-4 text-brand-700" />
              <div>
                <dt className="text-xs font-semibold text-slate-500">Full Name</dt>
                <dd className="font-semibold text-slate-900">{user?.name}</dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 text-brand-700" />
              <div>
                <dt className="text-xs font-semibold text-slate-500">Email</dt>
                <dd className="font-semibold text-slate-900">{user?.email}</dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 text-brand-700" />
              <div>
                <dt className="text-xs font-semibold text-slate-500">Role</dt>
                <dd className="font-semibold text-slate-900">{user?.role}</dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Globe className="mt-0.5 h-4 w-4 text-brand-700" />
              <div>
                <dt className="text-xs font-semibold text-slate-500">Home Country</dt>
                <dd className="font-semibold text-slate-900">{user?.home_country || '—'}</dd>
              </div>
            </div>
            <div className="flex items-start gap-3 sm:col-span-2">
              <Calendar className="mt-0.5 h-4 w-4 text-brand-700" />
              <div>
                <dt className="text-xs font-semibold text-slate-500">Member Since</dt>
                <dd className="font-semibold text-slate-900">
                  {user?.created_at ? new Date(user.created_at).toLocaleString() : '—'}
                </dd>
              </div>
            </div>
          </dl>

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-rose-700"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
