'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { supabase, BUCKET } from '@/lib/supabase';
import { photoMetadataSchema } from '@/lib/validations/photo';
import { slugify } from '@/lib/utils';

export async function deletePhoto(formData: FormData) {
  const id = formData.get('id') as string;
  const session = await auth();
  if (!session?.user?.id) throw new Error('Tidak terautentikasi');

  const photo = await prisma.photo.findUnique({ where: { id } });
  if (!photo) throw new Error('Foto tidak ditemukan');
  if (photo.userId !== session.user.id) throw new Error('Forbidden');

  if (photo.storageKey && supabase) {
    await supabase.storage.from(BUCKET).remove([photo.storageKey]).catch(() => null);
  }
  await prisma.photo.delete({ where: { id } });

  revalidatePath('/dashboard');
  revalidatePath('/');
  revalidatePath(`/u/${session.user.username}`);
}

export async function updatePhoto(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) throw new Error('Tidak terautentikasi');

  const id = formData.get('id') as string;
  const tagsRaw = formData.get('tags') as string;
  const tags = tagsRaw
    ? tagsRaw
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  const parsed = photoMetadataSchema.safeParse({
    title: formData.get('title'),
    description: formData.get('description') || undefined,
    tags,
    albumId: formData.get('albumId') || null,
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || 'Input tidak valid');
  }

  const photo = await prisma.photo.findUnique({ where: { id } });
  if (!photo) throw new Error('Foto tidak ditemukan');
  if (photo.userId !== session.user.id) throw new Error('Forbidden');

  await prisma.$transaction(async (tx) => {
    await tx.photo.update({
      where: { id },
      data: {
        title: parsed.data.title,
        description: parsed.data.description || null,
        albumId: parsed.data.albumId || null,
      },
    });

    await tx.photoTag.deleteMany({ where: { photoId: id } });

    for (const name of parsed.data.tags || []) {
      const slug = slugify(name);
      if (!slug) continue;
      const tag = await tx.tag.upsert({
        where: { slug },
        update: {},
        create: { name, slug },
      });
      await tx.photoTag.create({ data: { photoId: id, tagId: tag.id } });
    }
  });

  revalidatePath('/dashboard');
  revalidatePath(`/photos/${id}`);
  revalidatePath(`/u/${session.user.username}`);
  redirect('/dashboard');
}
