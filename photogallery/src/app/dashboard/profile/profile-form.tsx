'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { updateProfile } from '@/server/actions/profile';

interface Props {
  user: { name: string | null; bio: string | null; username: string; email: string };
}

export function ProfileForm({ user }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [pending, startTransition] = useTransition();

  const onSubmit = (formData: FormData) => {
    setError(null);
    setSuccess(false);
    startTransition(async () => {
      try {
        await updateProfile(formData);
        setSuccess(true);
        router.refresh();
      } catch (e: any) {
        setError(e.message || 'Gagal menyimpan');
      }
    });
  };

  return (
    <form action={onSubmit} style={{ maxWidth: 520 }}>
      <div className="field">
        <label>Username</label>
        <input value={user.username} disabled />
        <div style={{ fontSize: 12, color: 'var(--ink-soft)' }}>
          Username tidak bisa diubah saat ini.
        </div>
      </div>

      <div className="field">
        <label>Email</label>
        <input value={user.email} disabled />
      </div>

      <div className="field">
        <label htmlFor="name">Nama tampilan</label>
        <input id="name" name="name" maxLength={60} defaultValue={user.name || ''} />
      </div>

      <div className="field">
        <label htmlFor="bio">Bio</label>
        <textarea
          id="bio"
          name="bio"
          rows={3}
          maxLength={200}
          defaultValue={user.bio || ''}
          placeholder="Ceritakan sedikit tentang diri Anda (maks. 200 karakter)"
        />
      </div>

      {error && <div className="err">{error}</div>}
      {success && (
        <div style={{ fontSize: 13, color: 'var(--accent)', marginBottom: 12 }}>
          Profil tersimpan.
        </div>
      )}

      <button type="submit" className="btn btn-primary" disabled={pending}>
        {pending ? 'Menyimpan…' : 'Simpan'}
      </button>
    </form>
  );
}
