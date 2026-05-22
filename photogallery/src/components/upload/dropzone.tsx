'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useRouter } from 'next/navigation';
import imageCompression from 'browser-image-compression';
import { Icon } from '@/components/ui/icon';
import { Toast } from '@/components/ui/toast';

type Status = 'pending' | 'compressing' | 'uploading' | 'done' | 'error';

interface Row {
  id: string;
  file: File;
  thumb: string;
  progress: number;
  status: Status;
  error?: string;
  photoId?: string;
}

async function readDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      resolve({ width: 1200, height: 1600 });
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });
}

export function UploadDropzone() {
  const router = useRouter();
  const [rows, setRows] = useState<Row[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const upload = useCallback(async (row: Row) => {
    try {
      setRows((rs) => rs.map((r) => (r.id === row.id ? { ...r, status: 'compressing', progress: 10 } : r)));
      const compressed = await imageCompression(row.file, {
        maxSizeMB: 1.5,
        maxWidthOrHeight: 2048,
        useWebWorker: true,
      });

      const { width, height } = await readDimensions(compressed);

      setRows((rs) => rs.map((r) => (r.id === row.id ? { ...r, status: 'uploading', progress: 50 } : r)));

      const form = new FormData();
      form.append('file', compressed, row.file.name);
      form.append('width', String(width));
      form.append('height', String(height));

      const res = await fetch('/api/upload', { method: 'POST', body: form });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || 'Upload gagal');
      }
      const j = await res.json();
      setRows((rs) =>
        rs.map((r) =>
          r.id === row.id ? { ...r, status: 'done', progress: 100, photoId: j.photo.id } : r
        )
      );
    } catch (e: any) {
      setRows((rs) =>
        rs.map((r) =>
          r.id === row.id ? { ...r, status: 'error', error: e.message || 'Gagal upload' } : r
        )
      );
    }
  }, []);

  const onDrop = useCallback(
    (accepted: File[]) => {
      const incoming: Row[] = accepted.slice(0, 10).map((f) => ({
        id: `${Date.now()}-${Math.random()}`,
        file: f,
        thumb: URL.createObjectURL(f),
        progress: 0,
        status: 'pending',
      }));
      setRows((rs) => [...rs, ...incoming]);
      incoming.forEach(upload);
    },
    [upload]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/jpeg': [], 'image/png': [], 'image/webp': [] },
    maxSize: 10 * 1024 * 1024,
    maxFiles: 10,
  });

  const doneCount = rows.filter((r) => r.status === 'done').length;
  const allDone = rows.length > 0 && rows.every((r) => r.status === 'done' || r.status === 'error');

  return (
    <>
      <div {...getRootProps()} className="dropzone" data-active={isDragActive}>
        <input {...getInputProps()} />
        <Icon name="upload" size={36} stroke={1.2} />
        <h3 className="serif">{isDragActive ? 'Lepaskan untuk upload' : 'Tarik foto ke sini'}</h3>
        <p>atau klik untuk pilih file (JPG/PNG/WebP, maks. 10 MB, maks. 10 file)</p>
      </div>

      {rows.length > 0 && (
        <div className="upload-list">
          {rows.map((r) => (
            <div key={r.id} className="upload-row">
              <img className="upload-thumb" src={r.thumb} alt="" />
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 500,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {r.file.name}
                </div>
                <div style={{ fontSize: 12, color: 'var(--ink-soft)' }}>
                  {(r.file.size / 1024 / 1024).toFixed(2)} MB ·{' '}
                  {r.status === 'pending' && 'Menunggu…'}
                  {r.status === 'compressing' && 'Kompres…'}
                  {r.status === 'uploading' && 'Upload…'}
                  {r.status === 'done' && 'Selesai'}
                  {r.status === 'error' && <span style={{ color: 'var(--accent)' }}>{r.error}</span>}
                </div>
                <div className="progress">
                  <span style={{ width: `${r.progress}%` }} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                {r.status === 'done' && r.photoId && (
                  <a
                    href={`/dashboard/photos/${r.photoId}/edit`}
                    className="btn btn-ghost btn-sm"
                  >
                    Edit
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {allDone && doneCount > 0 && (
        <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
          <button
            className="btn btn-primary"
            onClick={() => {
              router.push('/dashboard');
              router.refresh();
            }}
          >
            Selesai · ke dashboard
          </button>
          <button
            className="btn btn-ghost"
            onClick={() => setRows([])}
          >
            Upload lagi
          </button>
        </div>
      )}

      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </>
  );
}
