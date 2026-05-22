import Link from 'next/link';
import { RegisterForm } from './register-form';

export default function RegisterPage() {
  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <h1 className="serif">
          Mulai dari <em className="italic" style={{ color: 'var(--accent)' }}>satu foto.</em>
        </h1>
        <p className="sub">Buat akun untuk upload, kelola album, dan profil publik di @username Anda.</p>
        <RegisterForm />
        <p style={{ textAlign: 'center', fontSize: 14, color: 'var(--ink-soft)', marginTop: 20 }}>
          Sudah punya akun?{' '}
          <Link href="/login" style={{ color: 'var(--ink)', fontWeight: 500 }}>
            Masuk
          </Link>
        </p>
      </div>
    </div>
  );
}
