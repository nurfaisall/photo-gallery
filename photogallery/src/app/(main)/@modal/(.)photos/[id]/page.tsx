import { notFound } from 'next/navigation';
import { getPhotoById } from '@/server/queries/photos';
import { Lightbox } from '@/components/lightbox/lightbox';

export const dynamic = 'force-dynamic';

export default async function PhotoModal({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const photo = await getPhotoById(id);
  if (!photo) return notFound();

  return (
    <Lightbox
      variant="modal"
      photo={{
        id: photo.id,
        title: photo.title,
        description: photo.description,
        imageUrl: photo.imageUrl,
        width: photo.width,
        height: photo.height,
        fileSize: photo.fileSize,
        mimeType: photo.mimeType,
        createdAt: photo.createdAt,
        user: photo.user,
        tags: photo.photoTags.map((pt) => pt.tag),
      }}
    />
  );
}
