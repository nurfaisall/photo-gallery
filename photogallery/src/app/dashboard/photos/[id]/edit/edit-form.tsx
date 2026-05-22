'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { updatePhoto } from '@/server/actions/photos';
import { Icon } from '@/components/ui/icon';

interface Props {
  photo: {
    id: string;
    title: string;
    description: string | null;
    albumId: string | null;
    tags: string[];
  };
  albums: { id: string; title: string }[];
}

export function EditForm({ photo, albums }: Props) {
  const router = useRouter();
  const [tags, setTags] = useState<string[]>(photo.tags);
  const [tagInput, setTagInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const addTag = () => {
    const t = tagInput.trim().toLowerCase();
    if (t && tags.length < 10 && !tags.includes(t) && t.length >= 2 && t.length <= 30) {
      setTags([...tags, t]);
    }
    setTagInput('');
  };

  const removeTag = (t: string) => setTags(tags.filter((x) => x !== t));

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag();
    }
  };

  const onSubmit = (formData: FormData) => {
    setError(null);
    formData.set('tags', tags.join(','));
    startTransition(async () => {
      try {
        await updatePhoto(formData);
      } catch (e: any) {
        setError(e.message || 'Gagal menyimpan');
      }
    });
  };

  return (
    <form action={onSubmit} style={{ display: 'flex', flexDirection: 'column' }}>
      <input type="hidden" name="id" value={photo.id} />

      <div className="field">
        <label htmlFor="title">Judul</label>
        <input
          id="title"
          name="title"
          required
          maxLength={100}
          defaultValue={photo.title}
          placeholder="Pagi di pasar, hujan di Sabang…"
        />
      </div>

      <div className="field">
        <label htmlFor="description">Deskripsi</label>
        <textarea
          id="description"
          name="description"
          rows={4}
          maxLength={500}
          defaultValue={photo.description || ''}
          placeholder="Cerita singkat tentang foto ini (opsional)"
        />
      </div>

      <div className="field">
        <label>Tag ({tags.length}/10)</label>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 6,
            padding: 8,
            border: '1px solid var(--line)',
            borderRadius: 6,
            background: 'var(--card)',
            minHeight: 44,
          }}
        >
          {tags.map((t) => (
            <span
              key={t}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '4px 10px',
                background: 'var(--paper-2)',
                borderRadius: 999,
                fontSize: 12,
              }}
            >
              #{t}
              <button
                type="button"
                onClick={() => removeTag(t)}
                style={{ background: 'transparent', border: 0, padding: 0, color: 'var(--ink-soft)' }}
                aria-label={`Hapus tag ${t}`}
              >
                <Icon name="x" size={12} />
              </button>
            </span>
          ))}
          <input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={onKey}
            onBlur={addTag}
            placeholder={tags.length === 0 ? 'street, hujan, jakarta…' : ''}
            style={{
              flex: 1,
              minWidth: 100,
              border: 0,
              outline: 0,
              background: 'transparent',
              padding: '4px 6px',
            }}
          />
        </div>
        <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginTop: 4 }}>
          Pisahkan dengan Enter atau koma. 2-30 karakter, lowercase.
        </div>
      </div>

      {albums.length > 0 && (
        <div className="field">
          <label htmlFor="albumId">Album</label>
          <select id="albumId" name="albumId" defaultValue={photo.albumId || ''}>
            <option value="">— Tanpa album —</option>
            {albums.map((a) => (
              <option key={a.id} value={a.id}>
                {a.title}
              </option>
            ))}
          </select>
        </div>
      )}

      {error && <div className="err" style={{ marginBottom: 12 }}>{error}</div>}

      <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? 'Menyimpan…' : 'Simpan perubahan'}
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => router.push('/dashboard')}
          disabled={pending}
        >
          Batal
        </button>
      </div>
    </form>
  );
}
