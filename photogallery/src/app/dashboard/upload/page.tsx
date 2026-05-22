import { UploadDropzone } from '@/components/upload/dropzone';

export default function UploadPage() {
  return (
    <main className="page page-narrow">
      <div style={{ marginBottom: 32 }}>
        <div className="mono" style={{ color: 'var(--ink-soft)', marginBottom: 8 }}>
          UPLOAD
        </div>
        <h1 className="serif" style={{ fontSize: 48, lineHeight: 1, margin: 0, letterSpacing: '-0.02em' }}>
          Tambah <em className="italic" style={{ color: 'var(--accent)' }}>foto baru.</em>
        </h1>
        <p style={{ color: 'var(--ink-soft)', marginTop: 12, fontSize: 16 }}>
          File akan dikompres otomatis di browser sebelum diunggah. Foto akan tampil di galeri publik.
        </p>
      </div>
      <UploadDropzone />
    </main>
  );
}
