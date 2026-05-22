import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { ProfileForm } from './profile-form';

export const dynamic = 'force-dynamic';

export default async function ProfileSettingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect('/login');

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true, bio: true, username: true, email: true },
  });
  if (!user) redirect('/login');

  return (
    <>
      <div className="dash-head">
        <div>
          <h1>Pengaturan profil</h1>
          <div className="sub">Tampilan profil publik Anda di @{user.username}</div>
        </div>
      </div>
      <ProfileForm user={user} />
    </>
  );
}
