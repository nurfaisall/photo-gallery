import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { supabase, BUCKET } from '@/lib/supabase';
import { getPhotoById } from '@/server/queries/photos';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const photo = await getPhotoById(id);
  if (!photo) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ photo });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const photo = await prisma.photo.findUnique({ where: { id } });
  if (!photo) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (photo.userId !== session.user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  if (photo.storageKey && supabase) {
    await supabase.storage.from(BUCKET).remove([photo.storageKey]).catch(() => null);
  }
  await prisma.photo.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
