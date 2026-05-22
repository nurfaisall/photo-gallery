'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Icon } from '@/components/ui/icon';
import { Avatar } from '@/components/ui/avatar';
import { photoGradient } from '@/lib/utils';
import type { PhotoListItem } from '@/server/queries/photos';

interface Props {
  photo: PhotoListItem;
  priority?: boolean;
}

export function PhotoCard({ photo, priority }: Props) {
  const [c1, c2] = photoGradient(photo.id);
  const aspect = `${photo.width} / ${photo.height}`;

  return (
    <Link href={`/photos/${photo.id}`} className="photo-card" scroll={false}>
      <div
        className="photo-img"
        style={
          {
            aspectRatio: aspect,
            ['--c1' as any]: c1,
            ['--c2' as any]: c2,
          } as React.CSSProperties
        }
      >
        <div className="grain" />
        {photo.imageUrl ? (
          <Image
            src={photo.imageUrl}
            alt={photo.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            priority={priority}
            style={{ objectFit: 'cover', zIndex: 2 }}
          />
        ) : (
          <div className="label">&ldquo;{photo.title}&rdquo;</div>
        )}
      </div>

      <div className="overlay">
        <div className="overlay-title">{photo.title}</div>
        <div className="overlay-user">
          <Avatar
            name={photo.author.name || photo.author.username}
            seed={photo.author.username}
            src={photo.author.image}
            size={20}
          />
          <span>{photo.author.name || photo.author.username}</span>
        </div>
      </div>

      <div className="overlay-actions">
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          title="Simpan"
          aria-label="Simpan"
        >
          <Icon name="bookmark" size={14} />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          title="Unduh"
          aria-label="Unduh"
        >
          <Icon name="download" size={14} />
        </button>
      </div>
    </Link>
  );
}
