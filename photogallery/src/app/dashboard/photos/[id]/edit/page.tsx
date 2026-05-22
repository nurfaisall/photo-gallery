import { notFound, redirect } from 'next/navigation';
import Image from 'next/image';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { photoGradient } from '@/lib/utils';
import { EditForm } from './edit-form';

export const dynamic = 'force-dynamic';

export default async function EditPhotoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect('/login');

  const photo = await prisma.photo.findUnique({
    where: { id },
    include: {
      photoTags: { include: { tag: { select: { name: true, slug: true } } } },
    },
  });
  if (!photo) return notFound();
  if (photo.userId !== session.user.id) return notFound();

  const albums = await prisma.album.findMany({
    where: { userId: session.user.id },
    select: { id: true, title: true },
    orderBy: { createdAt: 'desc' },
  });

  const [c1, c2] = photoGradient(photo.id);

  return (
    <>
      <div className="dash-head">
        <div>
          <h1>Edit foto</h1>
          <div className="sub">Lengkapi judul, deskripsi, dan tag agar mudah ditemukan.</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
        <div
          style={
            {
              position: 'relative',
              borderRadius: 8,
              overflow: 'hidden',
              aspectRatio: `${photo.width} / ${photo.height}`,
              background: `linear-gradient(135deg, ${c1}, ${c2})`,
              maxHeight: 560,
            } as React.CSSProperties
          }
        >
          {photo.imageUrl && (
            <Image
              src={photo.imageUrl}
              alt={photo.title}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              style={{ objectFit: 'cover' }}
            />
          )}
        </div>

        <EditForm
          photo={{
            id: photo.id,
            title: photo.title,
            description: photo.description,
            albumId: photo.albumId,
            tags: photo.photoTags.map((pt) => pt.tag.name),
          }}
          albums={albums}
        />
      </div>
    </>
  );
}
