'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon } from '@/components/ui/icon';

const ITEMS = [
  { href: '/dashboard', label: 'Foto saya', icon: 'image' as const, exact: true },
  { href: '/dashboard/upload', label: 'Upload', icon: 'upload' as const },
  { href: '/dashboard/profile', label: 'Pengaturan', icon: 'settings' as const },
];

export function DashSidebar() {
  const pathname = usePathname() || '';
  return (
    <aside className="dash-side">
      <div className="mono" style={{ color: 'var(--muted)', padding: '8px 14px', fontSize: 11 }}>
        DASHBOARD
      </div>
      {ITEMS.map((it) => {
        const active = it.exact ? pathname === it.href : pathname.startsWith(it.href);
        return (
          <Link key={it.href} href={it.href} className={active ? 'active' : ''}>
            <Icon name={it.icon} size={15} />
            {it.label}
          </Link>
        );
      })}
    </aside>
  );
}
