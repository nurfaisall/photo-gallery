'use server';

import { revalidatePath } from 'next/cache';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function updateProfile(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) throw new Error('Tidak terautentikasi');

  const name = (formData.get('name') as string | null)?.trim() || null;
  const bio = (formData.get('bio') as string | null)?.trim() || null;

  if (name && name.length > 60) throw new Error('Nama maksimal 60 karakter');
  if (bio && bio.length > 200) throw new Error('Bio maksimal 200 karakter');

  await prisma.user.update({
    where: { id: session.user.id },
    data: { name, bio },
  });

  revalidatePath(`/u/${session.user.username}`);
  revalidatePath('/dashboard/profile');
}
