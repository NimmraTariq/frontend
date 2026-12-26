import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Compass, Eye, EyeOff, Languages, MessageSquareText, ShieldCheck, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function LoginPage() {
  const { login, sessionMessage, clearSessionMessage } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    clearSessionMessage();

    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const profile = await login(email.trim(), password);
      toast.success(`Welcome back, ${profile.name}!`);
      navigate(profile.role === 'ADMIN' ? '/admin/places' : '/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-12">
      {/* Left branded showcase */}
      <div className="hero-pattern relative hidden flex-col justify-between p-12 text-white lg:col-span-6 lg:flex xl:col-span-7">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 text-amber-300 backdrop-blur-sm">
            <MessageSquareText className="h-6 w-6" />
          </div>
          <span className="font-display text-2xl font-extrabold tracking-tight">
            Indo<span className="text-amber-300">Friendly</span>
          </span>
        </div>

        <div className="max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold text-amber-200 backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5" />
            Built for International Students in Indonesia
          </span>
          <h1 className="mt-6 font-display text-4xl leading-tight font-extrabold tracking-tight xl:text-5xl">
            Speak casual Indonesian, understand local culture, feel at home.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-teal-100">
            Chat with your multi-turn AI Translator, ask everyday cultural questions, and discover curated groceries,
            traditional clothing, and cuisines across Yogyakarta.
          </p>

          <div className="mt-10 grid grid-cols-3 gap-4">
            {[
              { icon: Languages, title: 'AI Translator', sub: 'Casual & formal chat' },
              { icon: Compass, title: 'Local Guide', sub: '20+ curated places' },
              { icon: ShieldCheck, title: 'JWT & RBAC', sub: 'Secure token rotation' },
            ].map(({ icon: Icon, title, sub }) => (
              <div
                key={title}
                className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm"
              >
                <Icon className="h-5 w-5 text-amber-300" />
                <p className="mt-3 text-sm font-bold">{title}</p>
                <p className="mt-0.5 text-xs text-teal-100">{sub}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-teal-200/80">
          © 2026 IndoFriendly · Universitas Muhammadiyah Yogyakarta
        </p>
      </div>

      {/* Right login form */}
      <div className="flex flex-col items-center justify-center bg-slate-50 px-6 py-12 lg:col-span-6 xl:col-span-5">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-700 text-amber-200">
              <MessageSquareText className="h-5 w-5" />
            </div>
            <span className="font-display text-xl font-extrabold text-slate-900">
              Indo<span className="text-brand-700">Friendly</span>
            </span>
          </div>

          <h2 className="font-display text-3xl font-extrabold tracking-tight text-slate-900">
            Welcome back
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Sign in to continue to your IndoFriendly workspace.
          </p>

          {(sessionMessage || error) && (
            <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
              {error || sessionMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor="email">
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 transition outline-none focus:border-brand-600 focus:ring-3 focus:ring-brand-500/15"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor="password">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 pr-11 text-sm text-slate-900 transition outline-none focus:border-brand-600 focus:ring-3 focus:ring-brand-500/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-700 px-4 py-3 text-sm font-bold text-white shadow-sm shadow-brand-700/25 transition hover:bg-brand-800 disabled:opacity-60"
            >
              {submitting ? 'Signing in…' : 'Sign In'}
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            New international student?{' '}
            <Link to="/register" className="font-bold text-brand-700 hover:text-brand-800">
              Create an account
            </Link>
          </p>

          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
            <p className="font-bold text-slate-800">Quick role access</p>
            <p className="mt-1">
              Register publicly for a <span className="font-semibold text-brand-700">Student</span> account, or sign in
              with your seeded <span className="font-semibold text-amber-700">Admin</span> credentials to manage places,
              categories, tags, and uploaded media.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
