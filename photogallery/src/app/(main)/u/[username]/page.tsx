import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { listPhotos } from '@/server/queries/photos';
import { MasonryGrid } from '@/components/gallery/masonry-grid';
import { Avatar } from '@/components/ui/avatar';

export const dynamic = 'force-dynamic';

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const user = await prisma.user.findUnique({
    where: { username },
    select: {
      id: true,
      username: true,
      name: true,
      image: true,
      bio: true,
      _count: { select: { photos: true, albums: true } },
    },
  });

  if (!user) return notFound();

  const { items } = await listPhotos({ userId: user.id, take: 30 });

  return (
    <>
      <header className="profile-head">
        <Avatar
          name={user.name || user.username}
          seed={user.username}
          src={user.image}
          size={128}
        />
        <div style={{ flex: 1 }}>
          <h1>{user.name || user.username}</h1>
          <div className="handle">@{user.username}</div>
          {user.bio && <p className="bio">{user.bio}</p>}
          <div className="profile-counts">
            <span>
              <b>{user._count.photos}</b> foto
            </span>
            <span>
              <b>{user._count.albums}</b> album
            </span>
          </div>
        </div>
      </header>

      <main className="page" style={{ paddingTop: 32 }}>
        <div className="section-head">
          <h2 className="serif">Foto</h2>
          <span className="count">{user._count.photos} foto</span>
        </div>
        {items.length === 0 ? (
          <div className="empty">
            <h3 className="serif">Belum ada foto</h3>
            <p>@{user.username} belum mengunggah foto apa pun.</p>
          </div>
        ) : (
          <MasonryGrid photos={items} />
        )}
      </main>
    </>
  );
}
