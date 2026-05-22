// Mock data for PhotoGallery prototype

// Palette generators for placeholder photos — gradient + label
const GRADIENTS = [
  ['#E8C5A8', '#A66B4B'], // terracotta dusk
  ['#D4DCE3', '#5A7A8E'], // overcast sea
  ['#F0E4CF', '#C09B6E'], // sand wheat
  ['#1F2A36', '#3B5468'], // midnight blue
  ['#EFE6DD', '#8B6F47'], // linen oak
  ['#2A2520', '#7A5E47'], // espresso
  ['#C9D6CB', '#5A7560'], // sage forest
  ['#F4E3D7', '#D08770'], // peach blossom
  ['#1B1B1F', '#4A4A52'], // graphite
  ['#E2D4C0', '#8C7355'], // honey straw
  ['#B8C5D6', '#4A6480'], // arctic
  ['#F2D7C9', '#A65A4B'], // adobe
  ['#3A2D2A', '#8B5E48'], // walnut
  ['#D8E0DC', '#6B8377'], // mint stone
  ['#1F1B17', '#5D4A38'], // dark amber
  ['#E5D4C0', '#A6826A'], // tawny
  ['#2E3138', '#5C6573'], // slate steel
  ['#F0DDC8', '#B8826F'], // clay rose
  ['#9DB3A8', '#3F5A50'], // moss deep
  ['#E8DFD3', '#9B7E5E'], // bone tan
  ['#262528', '#4E4A56'], // ink violet
  ['#D5C5B0', '#7A5E3F'], // saddle leather
  ['#B5C9D4', '#3D5D70'], // glacier
  ['#F4E1D2', '#C28767'], // amber wash
  ['#262220', '#6B5238'], // burnt umber
  ['#CFD6CC', '#4A6055'], // sage shadow
  ['#EBDCC4', '#9C764A'], // golden hay
  ['#1E2226', '#3F4751'], // night slate
  ['#E0CFB8', '#8E6A47'], // cocoa cream
  ['#CBD8DE', '#506E7C'], // bay water
  ['#F1DACB', '#B97759'], // rust petal
  ['#2A2926', '#5C5040'], // smoked oak
];

const TITLES = [
  'Pagi di Pasar Beringharjo', 'Jalan Kasablanka, Hujan', 'Senja di Pelabuhan Sunda Kelapa',
  'Anak-anak Pulau Sebesi', 'Kabut Pagi Dieng', 'Sawah Tabanan',
  'Kopi Tubruk, Toko Tua', 'Stasiun Tugu, Tengah Malam', 'Pantai Ngandong Tanpa Orang',
  'Hujan Pertama Bulan Oktober', 'Burung-burung di Atap', 'Lampu Neon di Jalan Sabang',
  'Becak Parkir, Senin Pagi', 'Dapur Nenek', 'Lentera Kertas',
  'Pendaki Turun dari Merbabu', 'Kucing di Toko Buku', 'Hari Tanpa Matahari',
  'Sepasang Sepatu di Beranda', 'Mesin Tik Tua', 'Sungai Code, Subuh',
  'Pohon Beringin di Alun-alun', 'Pasar Bunga Rawa Belong', 'Naik Bus Malam ke Surabaya',
  'Jendela Pesawat', 'Anak-anak Main Layangan', 'Warung Mi Ayam',
  'Hujan di Kaca Mobil', 'Tukang Sayur Lewat', 'Lampu Tidur, Kamar Hotel',
  'Pelabuhan Merak, Subuh', 'Pelangi Setelah Ujian',
];

const TAGS_POOL = [
  'street', 'jakarta', 'film', '35mm', 'analog', 'hujan', 'minimal', 'monokrom',
  'kopi', 'travel', 'yogyakarta', 'pantai', 'gunung', 'pasar', 'malam', 'pagi',
  'urban', 'rural', 'sawah', 'tropis', 'arsitektur', 'potret', 'still-life',
  'dokumenter', 'editorial', 'kontras-tinggi', 'lo-fi', 'natural-light',
];

const USERS = [
  { username: 'aldi', name: 'Aldi Pranata', bio: 'Mahasiswa, kadang motret. Yogyakarta — Jakarta.', avatarSeed: 12, photoCount: 47 },
  { username: 'sarah-w', name: 'Sarah Wijaya', bio: 'Designer & moodboard collector.', avatarSeed: 8, photoCount: 23 },
  { username: 'rendra', name: 'Rendra Anggara', bio: 'Street photography. Roll film only.', avatarSeed: 20, photoCount: 89 },
  { username: 'maya.k', name: 'Maya Kusuma', bio: 'Dokumenter. Lebih banyak hilang daripada ditemukan.', avatarSeed: 4, photoCount: 156 },
  { username: 'bayu', name: 'Bayu Setiawan', bio: 'Senja, sawah, dan sepi.', avatarSeed: 16, photoCount: 34 },
  { username: 'tika.h', name: 'Tika Hartono', bio: 'Editorial & still life.', avatarSeed: 24, photoCount: 71 },
];

// Aspect ratios for masonry variety
const ASPECTS = [
  [3, 4], [4, 5], [2, 3], [3, 4], [4, 5], [1, 1], [3, 4], [4, 5],
  [2, 3], [3, 4], [5, 4], [4, 5], [3, 4], [2, 3], [4, 5], [3, 4],
  [4, 5], [3, 4], [2, 3], [4, 5], [3, 4], [1, 1], [4, 5], [3, 4],
  [2, 3], [3, 4], [4, 5], [3, 4], [4, 5], [2, 3], [3, 4], [4, 5],
];

function pickTags(seed, count) {
  const out = [];
  for (let i = 0; i < count; i++) {
    out.push(TAGS_POOL[(seed * 7 + i * 13) % TAGS_POOL.length]);
  }
  return [...new Set(out)];
}

const PHOTOS = TITLES.map((title, i) => {
  const [w, h] = ASPECTS[i % ASPECTS.length];
  const [c1, c2] = GRADIENTS[i % GRADIENTS.length];
  const user = USERS[i % USERS.length];
  return {
    id: 'p' + String(i + 1).padStart(3, '0'),
    title,
    description: i % 3 === 0 ? 'Diambil dengan Olympus OM-1, Kodak Gold 200. Tanpa retouch.' : (i % 3 === 1 ? 'Sore yang biasa, tapi cahayanya tidak.' : null),
    username: user.username,
    name: user.name,
    avatarSeed: user.avatarSeed,
    color1: c1,
    color2: c2,
    width: w * 200,
    height: h * 200,
    aspectW: w,
    aspectH: h,
    tags: pickTags(i + 1, 2 + (i % 3)),
    createdAt: `${2 + (i % 12)} ${['Mei','Apr','Mar','Feb','Jan','Des','Nov','Okt','Sep','Agu','Jul','Jun'][i % 12]} 2026`,
    fileSize: (1.2 + (i % 7) * 0.4).toFixed(1) + ' MB',
    camera: ['Olympus OM-1', 'Fuji X100V', 'Canon AE-1', 'Sony A7III', 'Leica M6'][i % 5],
    iso: [200, 400, 800, 1600][i % 4],
    aperture: ['f/1.8', 'f/2.8', 'f/4', 'f/5.6'][i % 4],
    albumId: i % 4 === 0 ? 'al' + (1 + (i % 3)) : null,
  };
});

const ALBUMS = [
  { id: 'al1', title: 'Bali Trip', description: '12 hari, satu lensa.', userId: 'aldi', username: 'aldi', count: 24, coverIdx: 0 },
  { id: 'al2', title: 'Street Jakarta', description: 'Roll demi roll.', userId: 'rendra', username: 'rendra', count: 18, coverIdx: 5 },
  { id: 'al3', title: 'Pulang Kampung', description: 'Pulang. Yang biasa saja.', userId: 'maya.k', username: 'maya.k', count: 31, coverIdx: 10 },
  { id: 'al4', title: 'Sawah & Sunyi', description: 'Tabanan, Mei 2026.', userId: 'bayu', username: 'bayu', count: 9, coverIdx: 4 },
];

window.MOCK = { PHOTOS, USERS, ALBUMS, TAGS_POOL };
