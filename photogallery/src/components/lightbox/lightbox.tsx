'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Icon } from '@/components/ui/icon';
import { Avatar } from '@/components/ui/avatar';
import { photoGradient, formatRelativeDate } from '@/lib/utils';

export interface LightboxPhoto {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string;
  width: number;
  height: number;
  fileSize?: number;
  mimeType?: string;
  createdAt: Date | string;
  user: {
    username: string;
    name: string | null;
    image: string | null;
    bio?: string | null;
  };
  tags: { name: string; slug: string }[];
}

interface Props {
  photo: LightboxPhoto;
  variant?: 'modal' | 'page';
}

export function Lightbox({ photo, variant = 'modal' }: Props) {
  const router = useRouter();
  const [c1, c2] = photoGradient(photo.id);
  const stageRef = useRef<HTMLDivElement>(null);

  const close = () => {
    if (variant === 'modal') router.back();
    else router.push('/');
  };

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const created =
    typeof photo.createdAt === 'string' ? new Date(photo.createdAt) : photo.createdAt;

  return (
    <AnimatePresence>
      <motion.div
        className="lightbox-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className="lightbox-top">
          <Link href="/" className="crumb" onClick={(e) => { e.preventDefault(); close(); }}>
            ← Kembali ke galeri
          </Link>
          <div style={{ display: 'flex', gap: 8 }}>
            {photo.imageUrl && (
              <a href={photo.imageUrl} download className="btn btn-ghost btn-sm">
                <Icon name="download" size={14} /> Unduh
              </a>
            )}
            <button className="nav-icon-btn" onClick={close} title="Tutup (Esc)" aria-label="Tutup">
              <Icon name="x" size={18} />
            </button>
          </div>
        </div>

        <div className="lightbox-body" onClick={(e) => e.stopPropagation()}>
          <div className="lightbox-stage" ref={stageRef}>
            <motion.div
              className="lightbox-image"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}
              style={
                {
                  ['--ar' as any]: `${photo.width} / ${photo.height}`,
                  background: `linear-gradient(135deg, ${c1} 0%, ${c2} 100%)`,
                } as React.CSSProperties
              }
            >
              {photo.imageUrl ? (
                <Image
                  src={photo.imageUrl}
                  alt={photo.title}
                  fill
                  sizes="80vw"
                  priority
                  style={{ objectFit: 'contain' }}
                />
              ) : (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'flex-end',
                    padding: 32,
                    color: 'rgba(255,255,255,0.78)',
                    fontFamily: 'var(--font-serif), serif',
                    fontStyle: 'italic',
                    fontSize: 32,
                    lineHeight: 1.1,
                  }}
                >
                  &ldquo;{photo.title}&rdquo;
                </div>
              )}
            </motion.div>
          </div>

          <aside className="lightbox-info">
            <h1 className="serif">{photo.title}</h1>
            <div className="by">
              <Avatar
                name={photo.user.name || photo.user.username}
                seed={photo.user.username}
                src={photo.user.image}
                size={32}
              />
              <div style={{ flex: 1 }}>
                <Link
                  href={`/u/${photo.user.username}`}
                  style={{ fontWeight: 500, color: 'var(--ink)' }}
                  onClick={close}
                >
                  {photo.user.name || photo.user.username}
                </Link>
                <div style={{ color: 'var(--ink-soft)', fontSize: 12 }}>
                  @{photo.user.username} · {formatRelativeDate(created)}
                </div>
              </div>
            </div>

            {photo.description && <p>{photo.description}</p>}

            <dl className="meta-row">
              <dt>Resolusi</dt>
              <dd>
                {photo.width} × {photo.height}
              </dd>
              {photo.fileSize ? (
                <>
                  <dt>Ukuran</dt>
                  <dd>{(photo.fileSize / 1024 / 1024).toFixed(2)} MB</dd>
                </>
              ) : null}
              {photo.mimeType ? (
                <>
                  <dt>Format</dt>
                  <dd>{photo.mimeType}</dd>
                </>
              ) : null}
            </dl>

            {photo.tags.length > 0 && (
              <div>
                <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginBottom: 8 }}>Tag</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {photo.tags.map((t) => (
                    <Link
                      key={t.slug}
                      href={`/?tag=${t.slug}`}
                      className="tag-link"
                      onClick={close}
                    >
                      #{t.slug}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div
              style={{
                marginTop: 'auto',
                paddingTop: 16,
                borderTop: '1px solid var(--line)',
                fontSize: 12,
                color: 'var(--ink-soft)',
                display: 'flex',
                gap: 8,
                justifyContent: 'flex-end',
              }}
            >
              <span className="kbd">Esc</span>
              <span>untuk tutup</span>
            </div>
          </aside>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
