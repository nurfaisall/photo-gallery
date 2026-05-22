'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import { Icon } from '@/components/ui/icon';
import { Avatar } from '@/components/ui/avatar';
import { useTheme } from './theme';

export function Navbar() {
  const pathname = usePathname() || '/';
  const router = useRouter();
  const { data: session } = useSession();
  const { theme, toggle } = useTheme();
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (r: string) => pathname === r || pathname.startsWith(r + '/');

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (q) router.push(`/?q=${encodeURIComponent(q)}`);
  };

  return (
    <nav className="nav">
      <div className="nav-inner">
        <Link href="/" className="nav-brand">
          <span>Galeri</span>
          <span className="dot italic">.</span>
        </Link>

        <form className="nav-search" onSubmit={onSearch}>
          <Icon name="search" size={15} />
          <input
            placeholder="Cari foto, tag, atau pengguna…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </form>

        <div className="nav-links" style={{ marginLeft: 'auto' }}>
          <Link href="/" className={`nav-link ${pathname === '/' ? 'active' : ''}`}>
            Jelajah
          </Link>

          <button
            className="nav-icon-btn"
            onClick={toggle}
            title={theme === 'dark' ? 'Mode terang' : 'Mode gelap'}
            aria-label="Toggle tema"
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={16} />
          </button>

          {session?.user ? (
            <>
              <Link href="/dashboard/upload" className="btn btn-primary btn-sm">
                <Icon name="upload" size={14} /> Upload
              </Link>
              <div style={{ position: 'relative' }}>
                <button
                  className="nav-avatar"
                  onClick={() => setMenuOpen((o) => !o)}
                  title="Menu"
                  aria-label="Menu user"
                  style={{ padding: 0 }}
                >
                  <Avatar
                    name={session.user.name || session.user.username}
                    seed={session.user.username}
                    src={session.user.image}
                    size={32}
                  />
                </button>
                {menuOpen && (
                  <div
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: 44,
                      background: 'var(--card)',
                      border: '1px solid var(--line)',
                      borderRadius: 8,
                      padding: 6,
                      width: 200,
                      boxShadow: 'var(--shadow-hover)',
                      zIndex: 50,
                    }}
                    onMouseLeave={() => setMenuOpen(false)}
                  >
                    <Link
                      href={`/u/${session.user.username}`}
                      onClick={() => setMenuOpen(false)}
                      style={menuItemStyle}
                    >
                      <Icon name="user" size={14} /> Profil saya
                    </Link>
                    <Link
                      href="/dashboard"
                      onClick={() => setMenuOpen(false)}
                      style={menuItemStyle}
                    >
                      <Icon name="grid" size={14} /> Dashboard
                    </Link>
                    <Link
                      href="/dashboard/profile"
                      onClick={() => setMenuOpen(false)}
                      style={menuItemStyle}
                    >
                      <Icon name="settings" size={14} /> Pengaturan
                    </Link>
                    <button
                      onClick={() => signOut({ callbackUrl: '/' })}
                      style={{ ...menuItemStyle, width: '100%', background: 'transparent', border: 0, textAlign: 'left' }}
                    >
                      <Icon name="logout" size={14} /> Keluar
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className="nav-link">
                Masuk
              </Link>
              <Link href="/register" className="btn btn-primary btn-sm">
                Daftar
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

const menuItemStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  padding: '8px 10px',
  borderRadius: 6,
  fontSize: 14,
  color: 'var(--ink)',
  cursor: 'pointer',
};
