import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/db';
import { registerSchema } from '@/lib/validations/auth';

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Input tidak valid' },
      { status: 400 }
    );
  }
  const { email, password, name, username } = parsed.data;

  const [emailTaken, usernameTaken] = await Promise.all([
    prisma.user.findUnique({ where: { email } }),
    prisma.user.findUnique({ where: { username } }),
  ]);
  if (emailTaken) {
    return NextResponse.json({ error: 'Email sudah terdaftar' }, { status: 409 });
  }
  if (usernameTaken) {
    return NextResponse.json({ error: 'Username sudah dipakai' }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { email, name, username, passwordHash },
    select: { id: true, email: true, username: true },
  });

  return NextResponse.json({ user });
}
