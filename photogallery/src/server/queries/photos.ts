import { prisma } from '@/lib/db';

export type PhotoListItem = {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string;
  width: number;
  height: number;
  createdAt: Date;
  author: {
    username: string;
    name: string | null;
    image: string | null;
  };
  tags: string[];
};

export async function listPhotos(opts: {
  take?: number;
  cursor?: string;
  tag?: string;
  q?: string;
  userId?: string;
  albumId?: string;
}): Promise<{ items: PhotoListItem[]; nextCursor: string | null }> {
  const take = Math.min(opts.take ?? 30, 60);
  const where: any = {};
  if (opts.userId) where.userId = opts.userId;
  if (opts.albumId) where.albumId = opts.albumId;
  if (opts.tag) {
    where.photoTags = { some: { tag: { slug: opts.tag } } };
  }
  if (opts.q) {
    const q = opts.q.trim();
    where.OR = [
      { title: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } },
      { photoTags: { some: { tag: { slug: { contains: q, mode: 'insensitive' } } } } },
      { user: { username: { contains: q, mode: 'insensitive' } } },
      { user: { name: { contains: q, mode: 'insensitive' } } },
    ];
  }

  const rows = await prisma.photo.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: take + 1,
    ...(opts.cursor ? { cursor: { id: opts.cursor }, skip: 1 } : {}),
    include: {
      user: { select: { username: true, name: true, image: true } },
      photoTags: { include: { tag: { select: { slug: true } } } },
    },
  });

  const hasMore = rows.length > take;
  const items = rows.slice(0, take).map((r) => ({
    id: r.id,
    title: r.title,
    description: r.description,
    imageUrl: r.imageUrl,
    width: r.width,
    height: r.height,
    createdAt: r.createdAt,
    author: r.user,
    tags: r.photoTags.map((pt) => pt.tag.slug),
  }));

  return { items, nextCursor: hasMore ? items[items.length - 1].id : null };
}

export async function getPhotoById(id: string) {
  return prisma.photo.findUnique({
    where: { id },
    include: {
      user: { select: { username: true, name: true, image: true, bio: true } },
      photoTags: { include: { tag: { select: { name: true, slug: true } } } },
      album: { select: { id: true, title: true } },
    },
  });
}
