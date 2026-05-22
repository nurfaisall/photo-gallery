'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';

export function LoginForm() {
  const router = useRouter();
  const search = useSearchParams();
  const redirectTo = search.get('redirectTo') || '/dashboard';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const googleEnabled =
    process.env.NEXT_PUBLIC_GOOGLE_ENABLED === '1' ||
    process.env.NEXT_PUBLIC_GOOGLE_ENABLED === 'true';

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await signIn('credentials', { email, password, redirect: false });
    setLoading(false);
    if (res?.error) {
      setError('Email atau password salah');
      return;
    }
    router.push(redirectTo);
    router.refresh();
  };

  return (
    <form onSubmit={onSubmit}>
      <div className="field">
        <label>Email</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          placeholder="nama@email.com"
        />
      </div>
      <div className="field">
        <label>Password</label>
        <input
          type="password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          placeholder="Min. 8 karakter"
        />
        {error && <div className="err">{error}</div>}
      </div>
      <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
        {loading ? 'Memproses…' : 'Masuk'}
      </button>
      {googleEnabled && (
        <>
          <div className="auth-divider">atau</div>
          <button
            type="button"
            className="btn btn-ghost btn-lg"
            style={{ width: '100%' }}
            onClick={() => signIn('google', { redirectTo })}
          >
            Lanjutkan dengan Google
          </button>
        </>
      )}
    </form>
  );
}
