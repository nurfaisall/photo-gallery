'use client';

import { Icon } from '@/components/ui/icon';

export function DeleteButton({ title }: { title: string }) {
  return (
    <button
      type="submit"
      title="Hapus"
      aria-label="Hapus"
      onClick={(e) => {
        if (!confirm(`Hapus foto "${title}"? Tindakan ini tidak bisa dibatalkan.`)) {
          e.preventDefault();
        }
      }}
      style={{
        width: 32,
        height: 32,
        borderRadius: 999,
        background: 'rgba(255,255,255,0.92)',
        border: 0,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#C4502E',
        cursor: 'pointer',
      }}
    >
      <Icon name="trash" size={14} />
    </button>
  );
}
