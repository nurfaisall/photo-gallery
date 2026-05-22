import Link from 'next/link';
import { Navbar } from '@/components/layout/navbar';

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="page" style={{ paddingTop: 120, textAlign: 'center' }}>
        <h1 className="serif" style={{ fontSize: 72, margin: 0, letterSpacing: '-0.02em' }}>
          404
        </h1>
        <p style={{ color: 'var(--ink-soft)', fontSize: 18, margin: '12px 0 32px' }}>
          Halaman tidak ditemukan.
        </p>
        <Link href="/" className="btn btn-primary">
          Kembali ke beranda
        </Link>
      </main>
    </>
  );
}
