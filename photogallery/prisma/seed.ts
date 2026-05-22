import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const USERS = [
  { username: 'aldi', name: 'Aldi Pranata', email: 'aldi@photogallery.test', bio: 'Mahasiswa, kadang motret. Yogyakarta — Jakarta.' },
  { username: 'sarah-w', name: 'Sarah Wijaya', email: 'sarah@photogallery.test', bio: 'Designer & moodboard collector.' },
  { username: 'rendra', name: 'Rendra Anggara', email: 'rendra@photogallery.test', bio: 'Street photography. Roll film only.' },
  { username: 'maya-k', name: 'Maya Kusuma', email: 'maya@photogallery.test', bio: 'Dokumenter. Lebih banyak hilang daripada ditemukan.' },
];

const TITLES = [
  'Pagi di Pasar Beringharjo', 'Jalan Kasablanka, Hujan', 'Senja di Pelabuhan Sunda Kelapa',
  'Anak-anak Pulau Sebesi', 'Kabut Pagi Dieng', 'Sawah Tabanan',
  'Kopi Tubruk, Toko Tua', 'Stasiun Tugu, Tengah Malam', 'Pantai Ngandong Tanpa Orang',
  'Hujan Pertama Bulan Oktober', 'Burung-burung di Atap', 'Lampu Neon di Jalan Sabang',
  'Becak Parkir, Senin Pagi', 'Dapur Nenek', 'Lentera Kertas',
  'Pendaki Turun dari Merbabu', 'Kucing di Toko Buku', 'Hari Tanpa Matahari',
];

const ASPECTS: [number, number][] = [
  [3, 4], [4, 5], [2, 3], [3, 4], [4, 5], [1, 1], [3, 4], [4, 5],
  [2, 3], [3, 4], [5, 4], [4, 5], [3, 4], [2, 3], [4, 5], [3, 4],
  [4, 5], [3, 4],
];

const TAGS = ['street', 'jakarta', 'film', 'analog', 'hujan', 'minimal', 'monokrom', 'travel', 'pasar', 'malam', 'pagi'];

async function main() {
  console.log('Seeding database...');

  const password = await bcrypt.hash('password123', 12);

  const users = await Promise.all(
    USERS.map((u) =>
      prisma.user.upsert({
        where: { email: u.email },
        update: {},
        create: {
          email: u.email,
          username: u.username,
          name: u.name,
          bio: u.bio,
          passwordHash: password,
        },
      })
    )
  );

  console.log(`Created ${users.length} users (password: password123)`);

  const tagRecords = await Promise.all(
    TAGS.map((t) =>
      prisma.tag.upsert({
        where: { slug: t },
        update: {},
        create: { name: t, slug: t },
      })
    )
  );
  const tagBySlug = Object.fromEntries(tagRecords.map((t) => [t.slug, t]));

  for (let i = 0; i < TITLES.length; i++) {
    const user = users[i % users.length];
    const [w, h] = ASPECTS[i % ASPECTS.length];
    const photo = await prisma.photo.create({
      data: {
        userId: user.id,
        title: TITLES[i],
        description:
          i % 3 === 0
            ? 'Diambil dengan Olympus OM-1, Kodak Gold 200. Tanpa retouch.'
            : i % 3 === 1
              ? 'Sore yang biasa, tapi cahayanya tidak.'
              : null,
        imageUrl: '', // placeholder gradient (no real image yet)
        storageKey: '',
        width: w * 400,
        height: h * 400,
        fileSize: 0,
        mimeType: 'image/jpeg',
      },
    });
    const photoTagSlugs = [TAGS[i % TAGS.length], TAGS[(i + 3) % TAGS.length]];
    await Promise.all(
      photoTagSlugs.map((slug) =>
        prisma.photoTag.create({
          data: { photoId: photo.id, tagId: tagBySlug[slug].id },
        })
      )
    );
  }

  console.log(`Created ${TITLES.length} photos`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
