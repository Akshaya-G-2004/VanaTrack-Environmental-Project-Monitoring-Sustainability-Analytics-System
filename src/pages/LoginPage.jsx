import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Leaf, Lock, Mail, User, AlertTriangle, KeyRound, ChevronDown, ChevronUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { user, isConfigured, signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/';

  const [mode, setMode] = useState('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showCredentials, setShowCredentials] = useState(false);

  // TODO(security): Remove demo credentials helper before production deployment.
  function fillDemoCredentials(demoEmail) {
    setMode('signin');
    setEmail(demoEmail);
    setPassword('vana123');
    setError('');
  }

  if (user) {
    return <Navigate to={redirectTo} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setNotice('');

    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }

    if (mode === 'signup' && password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signin') {
        await signIn(email, password);
        navigate(redirectTo, { replace: true });
      } else {
        const result = await signUp(email, password, fullName || email.split('@')[0]);
        if (result?.session) {
          navigate(redirectTo, { replace: true });
        } else {
          setNotice(
            'Account created! Please check your email to confirm your address before signing in.'
          );
          setMode('signin');
        }
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F7F9F7] px-4 py-10">
      {/* Background image */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 scale-105 bg-cover bg-center opacity-80 blur-[2px]"
        style={{ backgroundImage: "url('/login-bg.jpg')" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#F7F9F7]/20"
      />

      <div className="relative z-10 w-full max-w-md">
        {/* Brand Header */}
        <div className="mb-6 rounded-2xl bg-white/80 px-6 py-4 text-center shadow-sm backdrop-blur-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#18794E] text-white shadow-sm">
            <Leaf className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#202B25]">VanaTrack</h1>
          <p className="mt-1 text-sm text-[#78847D]">
            Environmental Project Monitoring & Sustainability Analytics
          </p>
        </div>

        {/* Supabase Setup Notice if .env missing */}
        {!isConfigured && (
          <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div>
                <p className="font-semibold">Supabase environment variables not configured</p>
                <p className="mt-1">
                  Copy <code className="rounded bg-amber-100 px-1">.env.example</code> to{' '}
                  <code className="rounded bg-amber-100 px-1">.env</code> and set{' '}
                  <code className="rounded bg-amber-100 px-1">VITE_SUPABASE_URL</code> and{' '}
                  <code className="rounded bg-amber-100 px-1">VITE_SUPABASE_ANON_KEY</code>.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Card */}
        <div className="rounded-2xl border border-[#E2E8E4] bg-white/95 p-7 shadow-lg backdrop-blur-sm">
          <div className="mb-6 flex rounded-lg bg-[#F7F9F7] p-1">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setError('');
              }}
              className={`flex-1 rounded-md py-2 text-sm font-medium transition-colors ${
                mode === 'signin'
                  ? 'bg-white text-[#202B25] shadow-sm'
                  : 'text-[#78847D] hover:text-[#202B25]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError('');
              }}
              className={`flex-1 rounded-md py-2 text-sm font-medium transition-colors ${
                mode === 'signup'
                  ? 'bg-white text-[#202B25] shadow-sm'
                  : 'text-[#78847D] hover:text-[#202B25]'
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          {notice && (
            <div className="mb-4 rounded-lg border border-[#BCE3CD] bg-[#E8F3ED] px-3.5 py-2.5 text-xs font-medium text-[#124D36]">
              {notice}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label htmlFor="fullName" className="block text-sm font-medium text-[#202B25]">
                  Full Name
                </label>
                <div className="relative mt-1.5">
                  <User className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#78847D]" />
                  <input
                    id="fullName"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Jane Doe"
                    className="w-full rounded-lg border border-[#D9E2DC] py-2.5 pl-9 pr-3.5 text-sm text-[#202B25] placeholder-[#94A099] focus:border-[#18794E] focus:outline-none focus:ring-2 focus:ring-[#18794E]/20"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-[#202B25]">
                Work Email
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#78847D]" />
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@vanatrack.com"
                  className="w-full rounded-lg border border-[#D9E2DC] py-2.5 pl-9 pr-3.5 text-sm text-[#202B25] placeholder-[#94A099] focus:border-[#18794E] focus:outline-none focus:ring-2 focus:ring-[#18794E]/20"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-[#202B25]">
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#78847D]" />
                <input
                  id="password"
                  type="password"
                  required
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-[#D9E2DC] py-2.5 pl-9 pr-3.5 text-sm text-[#202B25] placeholder-[#94A099] focus:border-[#18794E] focus:outline-none focus:ring-2 focus:ring-[#18794E]/20"
                />
              </div>
              {mode === 'signup' && (
                <p className="mt-1 text-[11px] text-[#78847D]">
                  Minimum 8 characters. New accounts start as Member; Admins can be assigned in
                  Supabase.
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting || !isConfigured}
              className="mt-2 w-full rounded-lg bg-[#18794E] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#124D36] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'signin'
                ? 'Sign In to VanaTrack'
                : 'Create Member Account'}
            </button>
          </form>

          {/* Assignment / Demo Login Credentials */}
          <div className="mt-5 border-t border-[#E2E8E4] pt-4">
            <button
              type="button"
              onClick={() => setShowCredentials((prev) => !prev)}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#E2E8E4] bg-[#F7F9F7] px-3 py-2 text-xs font-medium text-[#202B25] transition-colors hover:border-[#C8D6CE] hover:bg-[#E8F3ED]"
            >
              <KeyRound className="h-3.5 w-3.5 text-[#18794E]" />
              <span>Login Credentials</span>
              {showCredentials ? (
                <ChevronUp className="h-3.5 w-3.5 text-[#78847D]" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5 text-[#78847D]" />
              )}
            </button>

            {showCredentials && (
              <div className="mt-3 space-y-2.5 rounded-lg border border-[#E2E8E4] bg-[#F7F9F7] p-3 text-xs">
                <div className="flex items-center justify-between gap-2 rounded-md border border-[#E2E8E4] bg-white px-3 py-2">
                  <div>
                    <p className="font-semibold text-[#124D36]">Admin Login</p>
                    <p className="text-[#202B25]">admin@vanatrack.com</p>
                    <p className="text-[#78847D]">Password: <span className="font-medium text-[#202B25]">vana123</span></p>
                  </div>
                  <button
                    type="button"
                    onClick={() => fillDemoCredentials('admin@vanatrack.com')}
                    className="rounded-md bg-[#E8F3ED] px-2.5 py-1 text-[11px] font-medium text-[#124D36] hover:bg-[#D5EBDD]"
                  >
                    Use
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-md border border-[#E2E8E4] bg-white px-3 py-2">
                  <div>
                    <p className="font-semibold text-[#124D36]">Member Login</p>
                    <p className="text-[#202B25]">member@vanatrack.com</p>
                    <p className="text-[#78847D]">Password: <span className="font-medium text-[#202B25]">vana123</span></p>
                  </div>
                  <button
                    type="button"
                    onClick={() => fillDemoCredentials('member@vanatrack.com')}
                    className="rounded-md bg-[#E8F3ED] px-2.5 py-1 text-[11px] font-medium text-[#124D36] hover:bg-[#D5EBDD]"
                  >
                    Use
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
