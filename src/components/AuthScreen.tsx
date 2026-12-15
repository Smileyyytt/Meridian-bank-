import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { useBanking } from '../context/BankingContext';
import { verifyAuthorizedCredentials } from '../utils/authHash';

type AuthStep = 'credentials' | 'mfa';

export function AuthScreen() {
  const { loginSession, isDark } = useBanking();

  const [step, setStep] = useState<AuthStep>('credentials');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [mfaResentMsg, setMfaResentMsg] = useState<string | null>(null);

  const handleCredentialsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedId = identifier.trim();

    if (!trimmedId) {
      setError('Please enter your registered email address.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedId)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    if (!verifyAuthorizedCredentials(trimmedId, password)) {
      setError('Invalid email or password. Access is restricted to authorized account holders.');
      return;
    }

    setError(null);
    setMfaResentMsg(null);
    setStep('mfa');
  };

  const handleMfaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = mfaCode.replace(/\D/g, '');
    if (cleaned.length !== 6) {
      setError('Enter the 6-digit verification code to continue.');
      return;
    }
    if (!verifyAuthorizedCredentials(identifier, password)) {
      setError('Session verification failed. Please sign in again.');
      setStep('credentials');
      return;
    }
    setError(null);
    loginSession(identifier.trim());
  };

  const handleResendCode = () => {
    setMfaResentMsg('A fresh 6-digit security code has been dispatched to your device.');
    setError(null);
  };

  return (
    <div
      className={`min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 ${
        isDark ? 'dark' : ''
      }`}
    >
      {/* Left Architectural Private Banking Showcase (Desktop) */}
      <aside className="hidden lg:flex lg:col-span-5 relative overflow-hidden bg-slate-950 text-white flex-col justify-between p-12 border-r border-slate-800">
        {/* Refined Geometric Meridian SVG Background */}
        <svg
          aria-hidden="true"
          className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
          viewBox="0 0 600 800"
          fill="none"
        >
          <circle cx="520" cy="140" r="280" stroke="#14B8A6" strokeWidth="0.75" />
          <circle cx="520" cy="140" r="190" stroke="#94A3B8" strokeWidth="0.75" />
          <circle cx="80" cy="680" r="240" stroke="#0F766E" strokeWidth="0.75" />
          <line x1="0" y1="420" x2="600" y2="260" stroke="#334155" strokeWidth="0.75" />
          <line x1="120" y1="0" x2="480" y2="800" stroke="#1E293B" strokeWidth="0.75" />
        </svg>

        <div className="relative flex items-center gap-3">
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="text-teal-400 shrink-0"
          >
            <rect x="2" y="2" width="20" height="20" rx="4" stroke="currentColor" strokeWidth="1.75" />
            <path
              d="M7 16V8L12 13L17 8V16"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="font-display text-lg font-bold tracking-tight text-white">
            Meridian Bank
          </span>
        </div>

        <div className="relative space-y-6 max-w-md">
          <p className="text-xs font-medium tracking-wide text-teal-400">
            Private Wealth &amp; Liquidity Portal
          </p>
          <h2 className="font-display text-3xl font-semibold leading-tight tracking-tight text-white text-balance">
            Precision banking built for clarity, velocity, and capital preservation.
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Manage everyday liquidity, institutional-grade savings yields, card authorizations, and
            real-time domestic transfers from a single unified ledger.
          </p>

          <dl className="pt-6 border-t border-slate-800 grid grid-cols-2 gap-6">
            <div>
              <dt className="text-xs text-slate-400">Reserve Savings Yield</dt>
              <dd className="mt-1 text-xl font-mono tabular-nums font-semibold text-white">
                4.65% APY
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-400">Settlement Speed</dt>
              <dd className="mt-1 text-xl font-mono tabular-nums font-semibold text-white">
                Instant
              </dd>
            </div>
          </dl>
        </div>

        <div className="relative flex items-center justify-between text-xs text-slate-400 border-t border-slate-800/80 pt-6">
          <span>Member FDIC · Equal Housing Lender</span>
          <span className="flex items-center gap-1.5 text-slate-300">
            <Lock className="w-3.5 h-3.5 text-teal-400" />
            256-Bit TLS
          </span>
        </div>
      </aside>

      {/* Right Authentication Form Pane */}
      <div className="lg:col-span-7 flex flex-col justify-between px-4 py-8 sm:px-10">
        {/* Mobile Header */}
        <header className="max-w-md w-full mx-auto flex items-center justify-between lg:justify-end pt-2">
          <div className="flex items-center gap-2.5 lg:hidden">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="text-teal-700 dark:text-teal-400 shrink-0"
            >
              <rect
                x="2"
                y="2"
                width="20"
                height="20"
                rx="4"
                stroke="currentColor"
                strokeWidth="1.75"
              />
              <path
                d="M7 16V8L12 13L17 8V16"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Meridian Bank
            </span>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
            Protected Client Access
          </span>
        </header>

        <main className="max-w-md w-full mx-auto my-auto py-8">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
            {step === 'credentials' ? (
              <>
                <div>
                  <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                    Client Sign In
                  </h1>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
                    Enter your authorized email address and password to access your accounts.
                  </p>
                </div>

                <form onSubmit={handleCredentialsSubmit} noValidate className="space-y-4">
                  <div>
                    <label
                      htmlFor="login-identifier"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Email Address
                    </label>
                    <input
                      id="login-identifier"
                      type="email"
                      autoComplete="username"
                      placeholder="name@domain.com"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      required
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700 dark:focus:ring-teal-500"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="login-password"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-3.5 pr-10 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700 dark:focus:ring-teal-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-lg p-3 text-xs border bg-red-50 border-red-200 text-red-800 dark:bg-red-950/40 dark:border-red-900 dark:text-red-300"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 rounded-lg bg-slate-900 text-white hover:bg-slate-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-sm font-medium transition-colors whitespace-nowrap"
                  >
                    Continue to Two-Step Verification
                  </button>
                </form>
              </>
            ) : (
              <>
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStep('credentials');
                      setError(null);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back to sign in
                  </button>
                  <div className="flex items-center gap-2 pt-1">
                    <ShieldCheck className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0" />
                    <h1 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
                      Multi-Factor Verification
                    </h1>
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Enter your 6-digit security verification code for{' '}
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {identifier}
                    </span>
                    .
                  </p>
                </div>

                <form onSubmit={handleMfaSubmit} noValidate className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="mfa-code"
                        className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                      >
                        6-Digit Verification Code
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setMfaCode('482910');
                          setError(null);
                        }}
                        className="text-xs font-medium text-teal-700 dark:text-teal-400 hover:underline"
                      >
                        Fill sample code
                      </button>
                    </div>
                    <input
                      id="mfa-code"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      placeholder="000000"
                      value={mfaCode}
                      onChange={(e) =>
                        setMfaCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                      }
                      required
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-3 text-center text-xl font-mono tabular-nums tracking-[0.35em] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-700 dark:focus:ring-teal-500"
                    />
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-lg p-3 text-xs border bg-red-50 border-red-200 text-red-800 dark:bg-red-950/40 dark:border-red-900 dark:text-red-300"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>
                  )}

                  {mfaResentMsg && (
                    <div
                      role="status"
                      className="flex items-start gap-2 rounded-lg p-3 text-xs border bg-teal-50 border-teal-200 text-teal-900 dark:bg-teal-950/40 dark:border-teal-900 dark:text-teal-300"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{mfaResentMsg}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 rounded-lg bg-slate-900 text-white hover:bg-slate-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-sm font-medium transition-colors whitespace-nowrap"
                  >
                    Verify &amp; Open Private Dashboard
                  </button>

                  <div className="text-center pt-1">
                    <button
                      type="button"
                      onClick={handleResendCode}
                      className="text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:underline"
                    >
                      Resend verification code
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </main>

        <footer className="max-w-md w-full mx-auto text-center text-xs text-slate-500 dark:text-slate-400 pb-2">
          Meridian Private Client Portal · Session credentials are verified locally
        </footer>
      </div>
    </div>
  );
}
