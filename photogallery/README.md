# PhotoGallery

Platform galeri foto publik bergaya editorial-minimal. Visitor bisa jelajah tanpa login; user terdaftar bisa upload, mengelola foto/album, dan punya halaman profil publik di `/u/[username]`.

**Stack:** Next.js 15 App Router · TypeScript · TailwindCSS · Prisma (PostgreSQL) · Supabase Storage · Auth.js v5 · Framer Motion · react-masonry-css.

Desain mengikuti prototype HTML/JSX di folder induk (`../PhotoGallery.html`, `../uploads/photogallery/SPEC.md`).

---

## Quick Start (lokal)

Ringkasannya: install deps, nyalakan Postgres lewat Docker, migrate + seed, jalankan dev. Selesai dalam ±5 menit.

```powershell
# 1. Install dependencies (--legacy-peer-deps karena react-dropzone belum mark React 19 di peer dep)
npm install --legacy-peer-deps

# 2. Nyalakan Postgres lokal via Docker (sekali saja, container akan terus jalan)
docker compose up -d

# 3. Buat tabel + seed 18 foto demo + 4 user demo
npx prisma migrate dev --name init
npm run db:seed

# 4. Jalankan dev server
npm run dev
```

Buka http://localhost:3000.

---

## 1. Prasyarat

| Kebutuhan | Versi | Catatan |
|-----------|-------|---------|
| Node.js | 20+ | Diuji di 22.13 |
| npm | 10+ | |
| Docker Desktop | latest | Untuk Postgres lokal. Atau pakai Neon — lihat §3.2 |
| (opsional) Supabase project | — | Untuk upload foto nyata. Tanpa ini upload error, tapi semua halaman lain tetap render |
| (opsional) Google Cloud project | — | Untuk login Google OAuth. Tanpa ini, login email+password tetap jalan |

---

## 2. Install dependencies

```powershell
npm install --legacy-peer-deps
```

> Flag `--legacy-peer-deps` diperlukan karena `react-dropzone@14` belum mendaftarkan React 19 di peer dependency-nya. Aman untuk lokal & production — hanya melonggarkan resolusi peer dep, bukan menurunkan versi.

---

## 3. Konfigurasi `.env`

File `.env` sudah dibuat dengan default lokal (Postgres Docker). Anda hanya perlu mengganti `AUTH_SECRET` dan mengisi env opsional jika ingin pakai fitur eksternal.

### 3.1 Wajib untuk dev lokal

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/photogallery?schema=public"
AUTH_SECRET="ganti-dengan-32-karakter-acak-dari-openssl-rand-base64-32"
AUTH_URL="http://localhost:3000"
```

Generate `AUTH_SECRET`:
- PowerShell: `[Convert]::ToBase64String((1..32 | %% { Get-Random -Maximum 256 }))`
- Linux/macOS: `openssl rand -base64 32`

### 3.2 Pakai Neon (alternatif Docker)

Skip Docker compose, langsung pakai connection string Neon:

```env
DATABASE_URL="postgresql://USER:PASS@ep-xxx.region.neon.tech/dbname?sslmode=require"
```

### 3.3 Opsional — Supabase Storage (untuk upload foto)

Dari Supabase Dashboard → Project Settings → API:

```env
SUPABASE_URL="https://xxxxxxxx.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="eyJ..."   # service role, server-only
SUPABASE_BUCKET="photos"
```

Lalu buka **Storage** di dashboard, buat bucket bernama `photos`, set ke **Public**.

### 3.4 Opsional — Google OAuth

Di [Google Cloud Console](https://console.cloud.google.com/) → APIs & Services → Credentials → Create OAuth client (Web application):

- Authorized JavaScript origins: `http://localhost:3000`
- Authorized redirect URIs: `http://localhost:3000/api/auth/callback/google`

Lalu isi:

```env
AUTH_GOOGLE_ID="xxx.apps.googleusercontent.com"
AUTH_GOOGLE_SECRET="xxx"
```

---

## 4. Nyalakan Postgres (Docker)

```powershell
docker compose up -d
```

Container `photogallery-db` akan jalan di port `5432`. Cek dengan `docker ps`.

Untuk berhenti:

```powershell
docker compose down            # stop, data tetap di volume
docker compose down -v         # stop + hapus volume (reset DB total)
```

---

## 5. Migrasi DB + seed data demo

```powershell
npx prisma migrate dev --name init
npm run db:seed
```

Seed akan membuat:

- **4 user demo** (password sama: `password123`):
  - `aldi@photogallery.test` (Aldi Pranata)
  - `sarah@photogallery.test` (Sarah Wijaya)
  - `rendra@photogallery.test` (Rendra Anggara)
  - `maya@photogallery.test` (Maya Kusuma)
- **18 foto demo** (tanpa imageUrl — sengaja, supaya placeholder gradient+grain dari design prototype tampil. Upload foto baru lewat `/dashboard/upload` setelah Supabase di-setup untuk lihat foto nyata)
- **11 tag** populer

---

## 6. Jalankan dev server

```powershell
npm run dev
```

Buka http://localhost:3000.

| Skenario | URL |
|----------|-----|
| Homepage masonry + tag filter | http://localhost:3000/ |
| Lightbox modal | klik foto mana saja |
| Profil publik | http://localhost:3000/u/aldi |
| Login | http://localhost:3000/login |
| Register | http://localhost:3000/register |
| Dashboard | http://localhost:3000/dashboard (auto redirect ke login jika belum) |
| Upload | http://localhost:3000/dashboard/upload |

---

## 7. Fitur P0 yang sudah ada

| ID | Fitur | Rute / file |
|----|-------|-------------|
| F-01 | Login email+password | `/login` → `src/app/(auth)/login/` |
| F-02 | Login Google OAuth (opsional) | `/login` → `src/lib/auth.ts` |
| F-03 | Homepage gallery (masonry, hero, tag filter) | `/` → `src/app/(main)/page.tsx` |
| F-04 | Upload multi-file (drag&drop + kompres browser) | `/dashboard/upload` → `src/components/upload/dropzone.tsx` |
| F-05 | Lightbox (intercepting route + framer-motion) | klik foto → `src/components/lightbox/lightbox.tsx` |
| F-06 | Profil publik (header + masonry foto) | `/u/[username]` → `src/app/(main)/u/[username]/page.tsx` |
| F-07 | Dashboard manage foto (edit, delete, hover overlay) | `/dashboard` → `src/app/dashboard/page.tsx` |
| F-08 | Edit metadata (judul, deskripsi, tag chips, album) | `/dashboard/photos/[id]/edit` |

Bonus: dark mode toggle (disimpan di `localStorage`, tanpa flash karena script blocking di `<head>`).

---

## 8. Struktur direktori

```
photogallery/
├── docker-compose.yml         # Postgres 15 untuk dev lokal
├── .env                       # config lokal (jangan commit)
├── .env.example               # template
├── prisma/
│   ├── schema.prisma          # User, Photo, Tag, PhotoTag, Album, Account, Session
│   └── seed.ts                # 4 user + 18 foto + 11 tag
├── src/
│   ├── app/
│   │   ├── (auth)/            # login, register (tanpa navbar)
│   │   ├── (main)/            # homepage, lightbox, profile (dengan navbar)
│   │   │   ├── @modal/          # parallel route untuk lightbox modal
│   │   │   └── (.)photos/[id]/  # intercepting route
│   │   ├── dashboard/         # protected (middleware redirect)
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/route.ts
│   │   │   ├── register/route.ts
│   │   │   ├── upload/route.ts
│   │   │   └── photos/...
│   │   ├── layout.tsx         # root, font + theme bootstrap
│   │   ├── globals.css        # design tokens dari prototype
│   │   └── providers.tsx      # SessionProvider
│   ├── auth.config.ts         # edge-safe config untuk middleware
│   ├── middleware.ts          # protect /dashboard/*
│   ├── components/
│   │   ├── gallery/           # MasonryGrid, PhotoCard
│   │   ├── lightbox/          # Lightbox (framer-motion)
│   │   ├── upload/            # Dropzone + browser-image-compression
│   │   ├── layout/            # Navbar, DashSidebar, theme
│   │   └── ui/                # Icon, Avatar, Toast
│   ├── lib/
│   │   ├── auth.ts            # Auth.js full config (Node, dengan Prisma adapter)
│   │   ├── db.ts              # Prisma singleton
│   │   ├── supabase.ts        # Supabase storage client
│   │   ├── utils.ts           # cn, slugify, avatarGradient, photoGradient
│   │   └── validations/       # zod schemas
│   └── server/
│       ├── actions/           # deletePhoto, updatePhoto, updateProfile
│       └── queries/           # listPhotos, getPhotoById
```

---

## 9. Aturan Wajib (dari CLAUDE.md)

1. **Server Components by default** — tambahkan `'use client'` HANYA jika butuh state/event/browser API.
2. **Validasi semua input** dengan zod schema di `src/lib/validations/`.
3. **Validasi upload**: MIME `image/jpeg|png|webp`, max 10 MB per file.
4. **Auth session** akses via `auth()` dari `src/lib/auth.ts`.
5. **DB access HANYA dari server** — jangan expose Prisma ke browser.
6. **Owner check wajib** di setiap mutasi: `if (photo.userId !== session.user.id) throw new Error('Forbidden')`.
7. **Copy UI dalam Bahasa Indonesia**.
8. **Image render via `next/image`**, domain Supabase terdaftar di `next.config.js`.
9. **Form** pakai `react-hook-form` + `zodResolver` (atau native form + Server Action).
10. **Animasi via Framer Motion** dengan `prefers-reduced-motion` fallback.

---

## 10. Troubleshooting

### `error: Environment variable not found: DATABASE_URL`
File `.env` tidak terbaca. Pastikan ada di root `photogallery/`, bukan `photogallery/src/`.

### `Can't reach database server at localhost:5432`
Container Postgres belum jalan. Jalankan `docker compose up -d` dan tunggu healthcheck OK (`docker ps` → STATUS = `healthy`).

### Login Google: "OAuth client not found"
`AUTH_GOOGLE_ID/SECRET` belum di-set atau redirect URI di Google Console belum termasuk `http://localhost:3000/api/auth/callback/google`.

### Upload error "Supabase belum dikonfigurasi"
Pesan ini sengaja — Anda belum isi `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY` di `.env`. Halaman lain tetap jalan; upload akan jalan setelah env diisi.

### Foto tidak muncul, hanya gradient + grain
Itu placeholder dari seed (tanpa imageUrl). Upload foto baru lewat `/dashboard/upload` setelah Supabase di-setup.

### `npm install` ERESOLVE conflict
Pakai `npm install --legacy-peer-deps` (lihat §2).

---

## 11. Build & verifikasi

```powershell
npm run typecheck      # tsc --noEmit
npm run lint           # ESLint
npm run build          # production build (Prisma generate + Next build)
npm start              # jalankan production build
```

---

## 12. Lanjutan (P1+, belum dibuat)

Sesuai cakupan iterasi pertama (P0 saja), berikut belum diimplementasikan — lihat `../uploads/photogallery/SPEC.md` untuk detail:

- **F-09** Album CRUD lengkap (model `Album` sudah ada di schema, halaman publik belum)
- **F-10** Search global (sudah ada query `?q=` di homepage, halaman `/search` dedicated belum)
- **F-11** Filter by tag (sudah ada di homepage, navigasi global belum)
- **F-13** Infinite scroll (API cursor sudah ada di `listPhotos`, hook client belum)
- **F-14** Edit avatar/username (form sudah ada untuk name+bio, avatar upload belum)
- **F-15** Animasi ekstra (Framer Motion sudah aktif di lightbox; transition antar route belum)

---

## 13. Lisensi & sumber desain

Sumber spesifikasi & desain di `../uploads/photogallery/` (SPEC.md, CLAUDE.md, docs/agent_docs/). Visual tokens berasal dari prototype `../PhotoGallery.html`.
