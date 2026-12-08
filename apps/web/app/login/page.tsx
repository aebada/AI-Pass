'use client';

import { signIn } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState, type CSSProperties, type FormEvent } from 'react';
import { authApiUrl, authCallbackQuery } from '@/lib/auth-api';
import { PremiumNav } from '../components/premium/PremiumNav';
import styles from './login.module.css';

const usePhpAuth = process.env.NEXT_PUBLIC_USE_PHP_AUTH === '1';
const useLaravelAuth = process.env.NEXT_PUBLIC_USE_LARAVEL_AUTH === '1';

const fieldStyle: CSSProperties = {
  display: 'block',
  width: '100%',
  boxSizing: 'border-box',
  padding: '12px 14px',
  marginBottom: 12,
  borderRadius: 10,
  border: '1px solid rgba(128, 128, 128, 0.45)',
  background: 'transparent',
  color: 'inherit',
  font: 'inherit',
};

const labelStyle: CSSProperties = {
  display: 'block',
  marginBottom: 6,
  fontSize: 14,
  textAlign: 'left',
};

function safeCallback(value: string): string {
  return value.startsWith('/') && !value.startsWith('//') ? value : '/workspace';
}

function LoginContent() {
  const searchParams = useSearchParams();
  const callbackUrl = safeCallback(searchParams.get('callbackUrl') ?? '/workspace');
  const error = searchParams.get('error');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setFormError(null);

    try {
      const result = await signIn('credentials', {
        email: email.trim(),
        password,
        redirect: false,
      });

      if (!result || result.error) {
        setFormError('Email or password is incorrect, or the API server is not running.');
        setLoading(false);
        return;
      }

      // Full page load so the middleware sees the new session cookie.
      window.location.assign(callbackUrl);
    } catch {
      setFormError('Sign-in failed. Check that the API server is running and try again.');
      setLoading(false);
    }
  }

  // Hostinger deployments: sign-in is handled by the Laravel / PHP auth pages.
  if (useLaravelAuth || usePhpAuth) {
    const emailLoginHref = useLaravelAuth
      ? authApiUrl(`/auth/login${authCallbackQuery(callbackUrl)}`)
      : `/auth/login.php${
          callbackUrl !== '/workspace' ? `?callback=${encodeURIComponent(callbackUrl)}` : ''
        }`;

    const registerHref = useLaravelAuth
      ? authApiUrl(`/auth/register${authCallbackQuery(callbackUrl)}`)
      : '/auth/register.php';

    return (
      <div className={styles.page}>
        <PremiumNav variant="landing" />
        <main className={styles.main}>
          <div className={styles.card}>
            <div className={styles.badge}>Secure sign-in</div>
            <h1 className={styles.title}>Welcome to AI-Pass</h1>
            <p className={styles.subtitle}>
              Sign in with your email to get 500 free credits and access the AI Playground.
            </p>
            {error && (
              <div className={styles.error} role="alert">
                Sign-in failed. Please try again.
              </div>
            )}
            <p className={styles.hint}>
              <a href={emailLoginHref}>Email sign-in</a>
              {' · '}
              <a href={registerHref}>Create account</a>
            </p>
            <p className={styles.legal}>
              By continuing, you agree to AI-Pass terms and privacy policy.
            </p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <PremiumNav variant="landing" />

      <main className={styles.main}>
        <div className={styles.card}>
          <div className={styles.badge}>Secure sign-in</div>
          <h1 className={styles.title}>Welcome to AI-Pass</h1>
          <p className={styles.subtitle}>
            Sign in with your email and password to access the AI Playground.
          </p>

          {(formError || error) && (
            <div className={styles.error} role="alert">
              {formError ?? 'Sign-in failed. Please try again.'}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <label htmlFor="login-email" style={labelStyle}>
              Email
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              style={fieldStyle}
            />

            <label htmlFor="login-password" style={labelStyle}>
              Password
            </label>
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              style={fieldStyle}
            />

            <button type="submit" className={styles.googleBtn} disabled={loading}>
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          {process.env.NODE_ENV !== 'production' && (
            <p className={styles.hint}>
              Local test accounts: owner@acme.test, admin@acme.test, member@acme.test,
              owner@globex.test, member@globex.test
            </p>
          )}

          <p className={styles.legal}>
            By continuing, you agree to AI-Pass terms and privacy policy.
          </p>
        </div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className={styles.page} style={{ minHeight: '100vh' }} />}>
      <LoginContent />
    </Suspense>
  );
}