'use client';

import Masonry from 'react-masonry-css';
import { PhotoCard } from './photo-card';
import type { PhotoListItem } from '@/server/queries/photos';

const BREAKPOINTS = {
  default: 5,
  1280: 4,
  1024: 3,
  768: 2,
  480: 1,
};

export function MasonryGrid({ photos }: { photos: PhotoListItem[] }) {
  if (photos.length === 0) {
    return (
      <div className="empty">
        <h3 className="serif">Belum ada foto</h3>
        <p>Belum ada foto yang cocok dengan filter ini.</p>
      </div>
    );
  }
  return (
    <Masonry breakpointCols={BREAKPOINTS} className="masonry" columnClassName="masonry-col">
      {photos.map((p, i) => (
        <PhotoCard key={p.id} photo={p} priority={i < 6} />
      ))}
    </Masonry>
  );
}
