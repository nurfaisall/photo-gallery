import { NextResponse } from 'next/server';
import { nanoid } from 'nanoid';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { assertSupabase, BUCKET } from '@/lib/supabase';

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Tidak terautentikasi' }, { status: 401 });
  }

  const form = await req.formData().catch(() => null);
  if (!form) {
    return NextResponse.json({ error: 'Body tidak valid' }, { status: 400 });
  }

  const file = form.get('file');
  const width = Number(form.get('width') || 0);
  const height = Number(form.get('height') || 0);

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'File tidak ditemukan' }, { status: 400 });
  }
  if (!ALLOWED_MIME.has(file.type)) {
    return NextResponse.json(
      { error: 'Format tidak didukung. Hanya JPG, PNG, atau WebP.' },
      { status: 400 }
    );
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: 'Ukuran maksimum 10 MB per file' },
      { status: 400 }
    );
  }

  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const key = `${session.user.id}/${nanoid(12)}.${ext}`;

  const supabase = assertSupabase();
  const arrayBuf = await file.arrayBuffer();
  const { error: upErr } = await supabase.storage
    .from(BUCKET)
    .upload(key, new Uint8Array(arrayBuf), {
      contentType: file.type,
      upsert: false,
    });

  if (upErr) {
    return NextResponse.json({ error: `Gagal upload: ${upErr.message}` }, { status: 500 });
  }

  const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(key);

  const photo = await prisma.photo.create({
    data: {
      userId: session.user.id,
      title: file.name.replace(/\.[^.]+$/, '').slice(0, 100) || 'Tanpa judul',
      imageUrl: pub.publicUrl,
      storageKey: key,
      width: width || 1200,
      height: height || 1600,
      fileSize: file.size,
      mimeType: file.type,
    },
  });

  return NextResponse.json({ photo: { id: photo.id, imageUrl: photo.imageUrl } });
}
