import Link from 'next/link';
import { listPhotos } from '@/server/queries/photos';
import { MasonryGrid } from '@/components/gallery/masonry-grid';
import { Icon } from '@/components/ui/icon';

export const dynamic = 'force-dynamic';

const POPULAR_TAGS = ['street', 'film', 'hujan', 'minimal', 'travel', 'monokrom', 'pasar', 'sawah'];

type SearchParams = Promise<{ tag?: string; q?: string }>;

export default async function HomePage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const tag = sp.tag;
  const q = sp.q;

  const { items } = await listPhotos({ tag, q });

  const heading = q
    ? `"${q}"`
    : tag
      ? null
      : null;

  return (
    <>
      <header className="hero">
        <h1 className="hero-title">
          {tag ? (
            <>
              Foto bertanda <em>#{tag}</em>
            </>
          ) : q ? (
            <>
              Hasil untuk <em>{heading}</em>
            </>
          ) : (
            <>
              Galeri foto, <em>tanpa ribut.</em>
            </>
          )}
        </h1>
        <p className="hero-sub">
          {tag
            ? `Menampilkan ${items.length} foto dengan tag #${tag}. Hapus filter untuk kembali ke semua foto.`
            : q
              ? `${items.length} hasil ditemukan.`
              : 'Tempat sederhana untuk memajang foto. Tidak ada like, tidak ada follower, tidak ada iklan. Hanya foto, dipajang dengan layak.'}
        </p>

        <div className="hero-tags">
          {tag ? (
            <Link href="/" className="chip chip-clear">
              <Icon name="x" size={12} /> #{tag}
            </Link>
          ) : (
            POPULAR_TAGS.map((t) => (
              <Link key={t} href={`/?tag=${t}`} className="chip">
                #{t}
              </Link>
            ))
          )}
        </div>
      </header>

      <main className="page" style={{ paddingTop: 16 }}>
        <div className="section-head">
          <h2 className="serif">{tag || q ? 'Hasil' : 'Foto terbaru'}</h2>
          <span className="count">{items.length} foto</span>
        </div>
        <MasonryGrid photos={items} />
      </main>
    </>
  );
}
