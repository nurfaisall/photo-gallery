# PhotoGallery — SPEC.md

## 1. Ringkasan Produk

### 1.1 Masalah
Banyak pengguna ingin membagikan foto karya mereka secara publik tanpa harus berurusan dengan kompleksitas social network (likes, comments, follower) atau biaya hosting (Flickr Pro, SmugMug). Platform yang ada juga seringkali lambat, penuh iklan, atau memaksa user membuat akun bahkan untuk sekadar melihat foto.

### 1.2 Solusi
PhotoGallery adalah platform galeri foto publik bergaya masonry (Pinterest-like) di mana:
- **Visitor anonim** dapat menjelajahi semua foto tanpa registrasi.
- **User terdaftar** dapat upload foto, mengelola album, dan memiliki halaman profil publik.
- Tampilan visual-first dengan animasi halus (Framer Motion) dan layout responsif.
- Performa cepat berkat Next.js RSC + edge caching Vercel + image optimization.

### 1.3 Value Proposition
| Untuk | Pain | Value |
|-------|------|-------|
| Casual photographer | Sulit pamer karya tanpa effort sosial media | Upload + URL publik dalam 30 detik |
| Visitor anonim | Harus login di banyak platform | Browse & download tanpa akun |
| Hobbyist | Album berserakan di Drive/iCloud | Album tematik dengan URL share |

## 2. Target Pengguna & Persona

### 2.1 Persona 1 — "Aldi, Mahasiswa Hobby Fotografi"
- **Umur**: 21
- **Tech savvy**: Tinggi
- **Tujuan**: Memiliki portfolio online yang minimalis untuk tunjukan ke teman & calon klien freelance.
- **Frustrasi**: Instagram terlalu social, Flickr terasa kuno, Behance terlalu formal.
- **Goal di PhotoGallery**: Upload 50-200 foto perjalanan, atur per album (Bali Trip, Street Jakarta), share link `/u/aldi`.

### 2.2 Persona 2 — "Sarah, Visitor Anonim"
- **Umur**: 28
- **Tech savvy**: Sedang
- **Tujuan**: Cari inspirasi visual untuk mood board project desain.
- **Frustrasi**: Banyak situs minta login & paywall sebelum lihat full image.
- **Goal di PhotoGallery**: Browse homepage, klik foto → lightbox → download untuk referensi.

## 3. User Stories

| # | Story |
|---|-------|
| US-01 | Sebagai visitor, saya bisa membuka homepage dan melihat foto dalam layout masonry tanpa login. |
| US-02 | Sebagai visitor, saya bisa klik foto untuk melihat versi besar (lightbox) dengan tombol prev/next. |
| US-03 | Sebagai visitor, saya bisa search foto berdasar keyword. |
| US-04 | Sebagai pengguna baru, saya bisa register dengan email+password atau Google OAuth. |
| US-05 | Sebagai user, saya bisa upload multi foto dengan drag & drop dan melihat progress. |
| US-06 | Sebagai user, saya bisa mengisi title, description, tags, dan album untuk setiap foto. |
| US-07 | Sebagai user, saya bisa mengelola foto saya di dashboard (edit metadata, hapus). |
| US-08 | Sebagai user, saya memiliki halaman profil publik di `/u/[username]` yang menampilkan semua foto saya. |
| US-09 | Sebagai user, saya bisa membuat album dan mengelompokkan foto. |
| US-10 | Sebagai user, saya bisa edit profil (avatar, bio, username). |
| US-11 | Sebagai pengunjung & user, saya bisa toggle dark/light mode. |
| US-12 | Sebagai user, saya bisa logout. |

## 4. Tabel Fitur

| ID | Nama | Deskripsi singkat | Prioritas | Status |
|----|------|-------------------|-----------|--------|
| F-01 | Auth Email+Password | Register, login, logout via credentials | P0 | Planned |
| F-02 | Auth Google OAuth | Login via Google | P0 | Planned |
| F-03 | Public Homepage Gallery | Masonry grid semua foto publik | P0 | Planned |
| F-04 | Upload Foto | Multi-file drag & drop + auto compress | P0 | Planned |
| F-05 | Lightbox View | Modal fullscreen dengan navigasi | P0 | Planned |
| F-06 | Public Profile Page | `/u/[username]` dengan avatar, bio, gallery | P0 | Planned |
| F-07 | Dashboard Manage Foto | List, edit metadata, delete foto sendiri | P0 | Planned |
| F-08 | Photo Metadata | Title, description, tags, album | P0 | Planned |
| F-09 | Album/Koleksi | Create album, tambah foto, halaman album publik | P1 | Planned |
| F-10 | Search | Cari foto by title, tags, username | P1 | Planned |
| F-11 | Filter by Tag | Klik tag → filter homepage | P1 | Planned |
| F-12 | Dark Mode | Toggle tema disimpan di localStorage | P1 | Planned |
| F-13 | Infinite Scroll | Pagination cursor di gallery & profile | P1 | Planned |
| F-14 | Edit Profile | Update avatar, bio, username | P1 | Planned |
| F-15 | Animations | Framer Motion hover, transition, lightbox | P1 | Planned |
| F-16 | EXIF Display | Tampilkan kamera, lensa, ISO | P2 | Backlog V2 |
| F-17 | Download Original | Download foto resolusi penuh | P2 | Backlog V2 |
| F-18 | Share Link | Copy URL foto ke clipboard | P2 | Backlog V2 |
| F-19 | View Count | Counter view per foto | P2 | Backlog V2 |
| F-20 | Featured Section | Curated foto di homepage | P2 | Backlog V2 |

## 5. Detail Fitur P0

### F-01 — Auth Email+Password
**Deskripsi teknis**: Auth.js v5 Credentials provider. Password di-hash dengan `bcrypt` (cost 12). Session JWT-based, dengan cookie `__Secure-authjs.session-token`. Validasi email format & password min 8 karakter.

**Acceptance Criteria**:
- [ ] User dapat register dengan email valid + password min 8 karakter; gagal jika email duplikat.
- [ ] Password di-hash sebelum disimpan (cek tidak ada plaintext di DB).
- [ ] Login sukses dalam < 800ms p95.
- [ ] Session bertahan 30 hari, refreshable dengan setiap request (sliding session).
- [ ] Tombol logout menghapus cookie session dalam 1 request.
- [ ] Error message jelas: "Email sudah terdaftar", "Password minimal 8 karakter", "Email atau password salah".

### F-02 — Auth Google OAuth
**Deskripsi teknis**: Auth.js v5 Google provider. Saat first-time OAuth, generate `username` otomatis dari email prefix (e.g. `aldi.fotografer@gmail.com` → `aldi-fotografer-{nanoid 4}`). Redirect ke `/dashboard`.

**Acceptance Criteria**:
- [ ] Klik "Login dengan Google" membuka Google consent screen.
- [ ] Setelah consent, user redirect ke `/dashboard` dalam < 2 detik.
- [ ] Username auto-generated unik (cek collision di DB sebelum simpan).
- [ ] Avatar dari Google `picture` claim disimpan di field `image`.
- [ ] User existing (email sama) di-link otomatis ke OAuth account (lewat Auth.js Account table).

### F-03 — Public Homepage Gallery
**Deskripsi teknis**: Server Component fetch foto via Prisma `findMany` order by `createdAt desc`, limit 30, dengan cursor pagination. Render via `react-masonry-css` dengan breakpoint: 5 kolom (>=1280px), 4 (>=1024), 3 (>=768), 2 (>=640), 1 (<640). Gambar pakai `next/image` `priority` untuk 6 foto pertama.

**Acceptance Criteria**:
- [ ] Halaman load tanpa login dan menampilkan minimal 30 foto.
- [ ] Layout responsif sesuai breakpoint di atas, no layout shift (CLS < 0.05).
- [ ] LCP < 2.5 detik di koneksi 4G simulasi (Lighthouse).
- [ ] Infinite scroll memuat batch berikutnya (30 foto) saat scroll mencapai 80% halaman.
- [ ] Loading state berupa skeleton card matching aspect ratio.

### F-04 — Upload Foto
**Deskripsi teknis**: Komponen client `<Dropzone>` dengan `react-dropzone`. Setiap file diproses dengan `browser-image-compression` (maxSizeMB: 1.5, maxWidthOrHeight: 2048, useWebWorker: true) sebelum dikirim ke `POST /api/upload` (multipart/form-data). Server upload ke Supabase bucket `photos` dengan path `{userId}/{nanoid}.{ext}`, lalu insert record di tabel `Photo`.

**Acceptance Criteria**:
- [ ] User dapat drop atau klik untuk pilih multi-file (max 10 file per batch).
- [ ] Validasi MIME (`image/jpeg`, `image/png`, `image/webp`) dan size sebelum kompresi (reject > 10 MB original).
- [ ] Kompresi mengurangi rata-rata ukuran ≥ 50% pada foto 5 MB.
- [ ] Progress bar per file (0-100%) update real-time.
- [ ] Total waktu upload (kompresi + upload + insert DB) < 3 detik untuk 1 foto 5 MB di koneksi 10 Mbps.
- [ ] Setelah sukses, redirect ke `/dashboard/photos/[id]/edit` untuk isi metadata, atau jika multi-file ke `/dashboard`.
- [ ] Error per file di-handle individual (1 file gagal tidak membatalkan yang lain).

### F-05 — Lightbox View
**Deskripsi teknis**: Komponen client `<Lightbox>` di-mount lewat parallel route `(.)photos/[id]` (intercepting routes Next.js) sehingga URL berubah tanpa kehilangan context homepage. Animasi enter/exit Framer Motion `AnimatePresence` dengan `layoutId`. Body scroll lock saat terbuka.

**Acceptance Criteria**:
- [ ] Klik foto membuka modal fullscreen dalam < 300ms dengan animasi fade + scale.
- [ ] Tampilkan: foto resolusi besar, title, username (link ke profile), description, tags (clickable), tombol Download & Close.
- [ ] Navigasi: tombol prev/next, keyboard `←`/`→`, swipe horizontal di mobile.
- [ ] Tekan `Esc` atau klik backdrop → close.
- [ ] URL ter-update ke `/photos/[id]` (shareable). Reload URL langsung → render lightbox over homepage.
- [ ] Body scroll terkunci selama lightbox terbuka.

### F-06 — Public Profile Page
**Deskripsi teknis**: Route `/u/[username]`. Server Component fetch user + photos via Prisma. Layout: header (avatar 128px, name, username `@handle`, bio), tabs (Photos | Albums), masonry grid foto user.

**Acceptance Criteria**:
- [ ] URL `/u/[username]` accessible tanpa login.
- [ ] Tampilkan avatar, display name, username, bio (dengan link autodetect), jumlah foto, jumlah album.
- [ ] Empty state: "Belum ada foto" jika user belum upload.
- [ ] 404 jika username tidak ditemukan.
- [ ] Infinite scroll foto user (cursor-based, 24 per batch).

### F-07 — Dashboard Manage Foto
**Deskripsi teknis**: Route `/dashboard` protected (middleware redirect ke `/login`). Tampilkan grid foto user dengan hover overlay (Edit, Delete). Filter dropdown by album.

**Acceptance Criteria**:
- [ ] Hanya foto milik user login yang ditampilkan (cek `userId === session.user.id`).
- [ ] Klik Edit → `/dashboard/photos/[id]/edit`, form pre-filled, save dengan Server Action.
- [ ] Klik Delete → confirm modal, lalu hapus record DB + file Supabase dalam < 1 detik.
- [ ] Filter by album reload list tanpa full page reload (useTransition).
- [ ] Empty state dengan CTA "Upload Foto Pertama Anda".

### F-08 — Photo Metadata
**Deskripsi teknis**: Form edit dengan react-hook-form + zod. Tags input multi-value (input bertipe TagsInput, comma/Enter untuk separator). Tags disimpan di tabel `Tag` (slugified) dan dikaitkan via `PhotoTag`.

**Acceptance Criteria**:
- [ ] Title required (1-100 karakter).
- [ ] Description optional (max 500 karakter).
- [ ] Tags optional, max 10 per foto, tiap tag 2-30 karakter (auto-slugify ke lowercase + dash).
- [ ] Album optional (dropdown list album user).
- [ ] Submit menyimpan dalam < 500ms, toast sukses, kembali ke dashboard.

## 6. Detail Fitur P1 (ringkas)

### F-09 — Album/Koleksi
**AC**: User dapat create album dengan title (3-80 chars) + description optional + cover (auto = foto pertama). URL publik `/albums/[id]` tampilkan masonry foto dalam album. Foto bisa dipindah/keluar album.

### F-10 — Search
**AC**: Input search di navbar. Query ke `GET /api/search?q=...` mencari di `Photo.title`, `Photo.description`, `Tag.name`, `User.username`. Debounce 300ms. Hasil < 500ms p95.

### F-11 — Filter by Tag
**AC**: Klik tag mana pun (di lightbox/profile) → navigate ke `/?tag=sunset`. Server filter foto via `Tag.slug`. Indikator filter aktif di top bar dengan tombol clear.

### F-12 — Dark Mode
**AC**: Toggle di navbar. State disimpan di `localStorage` key `theme` (`light`/`dark`/`system`). Default = `system`. No flash of wrong theme (script blocking di `<head>`).

### F-13 — Infinite Scroll
**AC**: Implementasi via Intersection Observer trigger di-bottom. Cursor pagination berdasar `createdAt + id`. Loading indicator saat fetch. Stop ketika `nextCursor === null`.

### F-14 — Edit Profile
**AC**: Form di `/dashboard/profile`. Username unik, 3-20 chars, regex `^[a-z0-9_-]+$`. Avatar upload max 2 MB, di-resize ke 256x256 sebelum simpan. Bio max 200 chars.

### F-15 — Animations
**AC**: Hover photo card scale `1.02`, shadow elevate, durasi 200ms. Page transition fade 150ms. Lightbox `layoutId` shared element. Honor `prefers-reduced-motion: reduce` → disable.

## 7. Data Model (Prisma Schema Draft)

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            String    @id @default(cuid())
  email         String    @unique
  emailVerified DateTime?
  passwordHash  String?   // null jika OAuth-only
  name          String?
  username      String    @unique
  image         String?
  bio           String?   @db.VarChar(200)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  accounts Account[]
  sessions Session[]
  photos   Photo[]
  albums   Album[]

  @@index([username])
}

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String? @db.Text
  access_token      String? @db.Text
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String? @db.Text
  session_state     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime
  @@unique([identifier, token])
}

model Photo {
  id          String   @id @default(cuid())
  userId      String
  title       String   @db.VarChar(100)
  description String?  @db.VarChar(500)
  imageUrl    String   // Public URL Supabase
  storageKey  String   // Path internal Supabase, untuk delete
  width       Int
  height      Int
  fileSize    Int      // bytes
  mimeType    String
  albumId     String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user      User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  album     Album?     @relation(fields: [albumId], references: [id], onDelete: SetNull)
  photoTags PhotoTag[]

  @@index([userId, createdAt(sort: Desc)])
  @@index([createdAt(sort: Desc)])
  @@index([albumId])
}

model Tag {
  id        String     @id @default(cuid())
  name      String     // display name
  slug      String     @unique
  createdAt DateTime   @default(now())
  photoTags PhotoTag[]

  @@index([slug])
}

model PhotoTag {
  photoId String
  tagId   String
  photo   Photo @relation(fields: [photoId], references: [id], onDelete: Cascade)
  tag     Tag   @relation(fields: [tagId], references: [id], onDelete: Cascade)

  @@id([photoId, tagId])
  @@index([tagId])
}

model Album {
  id            String   @id @default(cuid())
  userId        String
  title         String   @db.VarChar(80)
  description   String?  @db.VarChar(300)
  coverPhotoId  String?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  user   User    @relation(fields: [userId], references: [id], onDelete: Cascade)
  photos Photo[]

  @@index([userId])
}
```

## 8. API Endpoints

| Method | Path | Deskripsi | Auth? |
|--------|------|-----------|-------|
| POST | `/api/auth/[...nextauth]` | Auth.js handler (login, callback, signout) | No |
| GET | `/api/photos` | List foto (cursor pagination, filter `tag`, `q`) | No |
| POST | `/api/upload` | Multipart upload multi-file | Yes |
| GET | `/api/photos/[id]` | Detail foto | No |
| PATCH | `/api/photos/[id]` | Update metadata foto sendiri | Yes (owner) |
| DELETE | `/api/photos/[id]` | Hapus foto sendiri (DB + storage) | Yes (owner) |
| GET | `/api/users/[username]` | Detail user publik + counts | No |
| PATCH | `/api/users/me` | Update profil sendiri | Yes |
| GET | `/api/albums` | List album (filter `userId`) | No |
| POST | `/api/albums` | Buat album baru | Yes |
| GET | `/api/albums/[id]` | Detail album + foto | No |
| PATCH | `/api/albums/[id]` | Update album sendiri | Yes (owner) |
| DELETE | `/api/albums/[id]` | Hapus album sendiri (foto tetap, album-id null) | Yes (owner) |
| GET | `/api/search?q=` | Cari foto/user/tag | No |

Detail request/response lengkap di [docs/agent_docs/api_contracts.md](docs/agent_docs/api_contracts.md).

## 9. KPI & Metrik Sukses

| Metrik | Target | Cara ukur |
|--------|--------|-----------|
| Time to upload (5 MB foto) | < 3 detik p95 | Timing client-side (PerformanceObserver) |
| Homepage LCP | < 2.5 detik | Lighthouse / Vercel Analytics |
| Lighthouse Performance | > 85 | CI Lighthouse run |
| Lighthouse Accessibility | > 90 | CI Lighthouse run |
| API GET /api/photos response time | < 250ms p95 | Vercel Analytics / log |
| Auth login success rate | > 98% | Log error rate / total attempt |
| Crash-free session | > 99.5% | Sentry (opsional) |
| Conversion register → first upload | > 60% (within 5 menit) | DB query funnel |
| Storage cost per user (30 hari aktif) | < 100 MB rata-rata | Supabase usage report |

## 10. Out of Scope V1

- Comments, likes, follow user (no social graph)
- Payment / premium tier
- Mobile app native (iOS/Android)
- Video upload
- AI-based auto tagging / search
- Marketplace / sale
- Notifikasi (email digest, push)
- Multi-language UI (V1 hanya Bahasa Indonesia)
- Admin panel / moderation tooling (manual via Supabase dashboard)
- Backup/export data user

## 11. Risiko & Mitigasi

| # | Risiko | Dampak | Mitigasi |
|---|--------|--------|----------|
| R-01 | Upload foto NSFW / ilegal | Legal & branding | Tambah TOS jelas + manual moderation via Supabase dashboard di V1. Plan Cloudflare/AWS Rekognition di V2. |
| R-02 | Storage cost meledak (Supabase free tier 1 GB) | Service down | Hard cap 10 MB/foto + 100 foto/user di V1. Monitoring weekly. Compress paksa di server jika client gagal. |
| R-03 | Cold start Neon serverless | Lambat di request pertama | Gunakan Neon connection pooling + Prisma `pgbouncer=true`. Warmup ping di middleware. |
| R-04 | Race condition upload (user double-click) | Duplicate record | Idempotency key di Server Action + disable button saat in-flight. |
| R-05 | Username takeover saat OAuth (collision) | UX jelek | Append random suffix saat conflict; user bisa edit username sekali bebas. |
| R-06 | Image hotlinking dari domain lain | Bandwidth cost | Set Supabase CORS, tambahkan referrer policy header. |
| R-07 | XSS dari description / bio | Security | Sanitize dengan `DOMPurify` saat render rich text; gunakan `dangerouslySetInnerHTML` hanya setelah sanitize. |

## 12. Pertanyaan Terbuka

1. Apakah perlu rate limit upload (misal 20 foto / jam / user)? Default V1: belum, tapi siapkan slot di middleware.
2. Apakah perlu CAPTCHA pada register untuk cegah spam bot? Default V1: tidak, tambah jika ada serangan.
3. Apakah delete foto = soft delete (recoverable 30 hari) atau hard delete? Default V1: hard delete (lebih sederhana).
4. Apakah OAuth Google saja cukup, atau perlu GitHub/Twitter juga? Default V1: Google saja.
5. Strategi backup database? Apakah cukup snapshot Neon harian? Default V1: ya.
6. Domain custom user? (`/u/aldi` vs `aldi.photogallery.app`) Default V1: subpath only.
7. Image variant strategy (thumbnail, medium, large) — generate on-upload atau on-demand via next/image? Default V1: on-demand `next/image`.
