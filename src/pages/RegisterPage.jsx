import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Eye, EyeOff, MessageSquareText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    home_country: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const set = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
    setFormError('');
  };

  const validateClient = () => {
    const errs = {};
    if (form.name.trim().length < 2 || form.name.trim().length > 100) {
      errs.name = 'Name must be between 2 and 100 characters.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (form.home_country.trim().length < 2 || form.home_country.trim().length > 80) {
      errs.home_country = 'Home country must be between 2 and 80 characters.';
    }
    if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) {
      errs.password = 'At least 8 characters with 1 letter and 1 digit.';
    }
    if (form.password !== form.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateClient();
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        home_country: form.home_country.trim(),
        password: form.password,
      });
      toast.success('Account created! You can now sign in.');
      navigate('/login', { replace: true });
    } catch (err) {
      if (err.errors) setFieldErrors(err.errors);
      setFormError(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (key) =>
    `w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-slate-900 transition outline-none ${
      fieldErrors[key]
        ? 'border-rose-400 focus:border-rose-500 focus:ring-3 focus:ring-rose-500/15'
        : 'border-slate-300 focus:border-brand-600 focus:ring-3 focus:ring-brand-500/15'
    }`;

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-10">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/50 sm:p-10">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-700 text-amber-200">
            <MessageSquareText className="h-5 w-5" />
          </div>
          <span className="font-display text-xl font-extrabold text-slate-900">
            Indo<span className="text-brand-700">Friendly</span>
          </span>
        </div>

        <h1 className="mt-6 font-display text-2xl font-extrabold text-slate-900">
          Create your student account
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Public registration creates an <span className="font-semibold text-brand-700">International Student</span>{' '}
          account with full access to AI Translator Chat, Ask AI, Local Guide, and Bookmarks.
        </p>

        {formError && (
          <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor="name">
              Full name
            </label>
            <input id="name" value={form.name} onChange={set('name')} placeholder="Aisha Rahman" className={inputClass('name')} />
            {fieldErrors.name && <p className="mt-1 text-xs font-medium text-rose-600">{fieldErrors.name}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor="reg-email">
                Email
              </label>
              <input
                id="reg-email"
                type="email"
                value={form.email}
                onChange={set('email')}
                placeholder="aisha@example.com"
                className={inputClass('email')}
              />
              {fieldErrors.email && <p className="mt-1 text-xs font-medium text-rose-600">{fieldErrors.email}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor="country">
                Home country
              </label>
              <input
                id="country"
                value={form.home_country}
                onChange={set('home_country')}
                placeholder="Malaysia"
                className={inputClass('home_country')}
              />
              {fieldErrors.home_country && (
                <p className="mt-1 text-xs font-medium text-rose-600">{fieldErrors.home_country}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor="reg-password">
                Password
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={set('password')}
                  placeholder="Min. 8 chars"
                  className={`${inputClass('password')} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-xs font-medium text-rose-600">{fieldErrors.password}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor="confirm">
                Confirm password
              </label>
              <input
                id="confirm"
                type={showPassword ? 'text' : 'password'}
                value={form.confirmPassword}
                onChange={set('confirmPassword')}
                placeholder="Repeat password"
                className={inputClass('confirmPassword')}
              />
              {fieldErrors.confirmPassword && (
                <p className="mt-1 text-xs font-medium text-rose-600">{fieldErrors.confirmPassword}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-brand-50 px-3.5 py-2.5 text-xs font-medium text-brand-900">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-600" />
            <span>Passwords are hashed with bcrypt. Role is strictly assigned server-side as STUDENT.</span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-700 px-4 py-3 text-sm font-bold text-white shadow-sm shadow-brand-700/25 transition hover:bg-brand-800 disabled:opacity-60"
          >
            {submitting ? 'Creating account…' : 'Create Account'}
            {!submitting && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-brand-700 hover:text-brand-800">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
