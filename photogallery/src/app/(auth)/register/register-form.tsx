'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';

export function RegisterForm() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', username: '', email: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const update = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError(j.error || 'Gagal mendaftar');
      setLoading(false);
      return;
    }
    await signIn('credentials', {
      email: form.email,
      password: form.password,
      redirect: false,
    });
    setLoading(false);
    router.push('/dashboard');
    router.refresh();
  };

  return (
    <form onSubmit={onSubmit}>
      <div className="field">
        <label>Nama lengkap</label>
        <input required minLength={1} maxLength={60} value={form.name} onChange={update('name')} />
      </div>
      <div className="field">
        <label>Username</label>
        <input
          required
          minLength={3}
          maxLength={20}
          pattern="^[a-z0-9_-]+$"
          value={form.username}
          onChange={update('username')}
          placeholder="aldi, sarah-w, …"
        />
      </div>
      <div className="field">
        <label>Email</label>
        <input required type="email" value={form.email} onChange={update('email')} />
      </div>
      <div className="field">
        <label>Password</label>
        <input
          required
          type="password"
          minLength={8}
          value={form.password}
          onChange={update('password')}
          placeholder="Min. 8 karakter"
        />
        {error && <div className="err">{error}</div>}
      </div>
      <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
        {loading ? 'Mendaftar…' : 'Buat akun'}
      </button>
    </form>
  );
}
