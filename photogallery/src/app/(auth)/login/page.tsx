import { Suspense } from 'react';
import Link from 'next/link';
import { LoginForm } from './login-form';

export default function LoginPage() {
  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <h1 className="serif">
          Selamat datang <em className="italic" style={{ color: 'var(--accent)' }}>kembali.</em>
        </h1>
        <p className="sub">Masuk untuk upload, kelola album, dan profil publik Anda.</p>
        <Suspense fallback={null}>
          <LoginForm />
        </Suspense>
        <div className="auth-divider">atau</div>
        <p style={{ textAlign: 'center', fontSize: 14, color: 'var(--ink-soft)' }}>
          Belum punya akun?{' '}
          <Link href="/register" style={{ color: 'var(--ink)', fontWeight: 500 }}>
            Daftar
          </Link>
        </p>
      </div>
    </div>
  );
}
