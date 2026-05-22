import { NextResponse } from 'next/server';
import { listPhotos } from '@/server/queries/photos';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const cursor = url.searchParams.get('cursor') || undefined;
  const tag = url.searchParams.get('tag') || undefined;
  const q = url.searchParams.get('q') || undefined;
  const data = await listPhotos({ cursor, tag, q });
  return NextResponse.json(data);
}
