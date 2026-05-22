import Link from 'next/link';
import Image from 'next/image';
import { auth } from '@/lib/auth';
import { listPhotos } from '@/server/queries/photos';
import { Icon } from '@/components/ui/icon';
import { photoGradient } from '@/lib/utils';
import { deletePhoto } from '@/server/actions/photos';
import { DeleteButton } from './delete-button';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const { items } = await listPhotos({ userId: session.user.id, take: 60 });

  return (
    <>
      <div className="dash-head">
        <div>
          <h1>Foto saya</h1>
          <div className="sub">{items.length} foto</div>
        </div>
        <Link href="/dashboard/upload" className="btn btn-primary">
          <Icon name="upload" size={14} /> Upload baru
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="empty">
          <h3 className="serif">Belum ada foto</h3>
          <p>Mulai dengan unggah foto pertama Anda — file akan dikompres otomatis di browser.</p>
          <Link href="/dashboard/upload" className="btn btn-accent">
            <Icon name="upload" size={14} /> Upload foto pertama
          </Link>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
            gap: 18,
          }}
        >
          {items.map((p) => {
            const [c1, c2] = photoGradient(p.id);
            return (
              <div key={p.id} className="photo-card" style={{ aspectRatio: `${p.width} / ${p.height}` }}>
                <div
                  className="photo-img"
                  style={
                    {
                      aspectRatio: `${p.width} / ${p.height}`,
                      ['--c1' as any]: c1,
                      ['--c2' as any]: c2,
                    } as React.CSSProperties
                  }
                >
                  <div className="grain" />
                  {p.imageUrl ? (
                    <Image
                      src={p.imageUrl}
                      alt={p.title}
                      fill
                      sizes="240px"
                      style={{ objectFit: 'cover', zIndex: 2 }}
                    />
                  ) : (
                    <div className="label">&ldquo;{p.title}&rdquo;</div>
                  )}
                </div>
                <div className="overlay">
                  <div className="overlay-title">{p.title}</div>
                </div>
                <div className="overlay-actions">
                  <Link
                    href={`/dashboard/photos/${p.id}/edit`}
                    title="Edit"
                    aria-label="Edit"
                    style={overlayBtn}
                  >
                    <Icon name="edit" size={14} />
                  </Link>
                  <form action={deletePhoto} style={{ display: 'inline' }}>
                    <input type="hidden" name="id" value={p.id} />
                    <DeleteButton title={p.title} />
                  </form>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

const overlayBtn: React.CSSProperties = {
  width: 32,
  height: 32,
  borderRadius: 999,
  background: 'rgba(255,255,255,0.92)',
  border: 0,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: '#1a1815',
};
