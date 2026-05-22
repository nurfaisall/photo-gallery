# PhotoGallery

Platform galeri foto publik bergaya editorial-minimal. Visitor bisa jelajah tanpa login; user terdaftar bisa upload, mengelola foto/album, dan punya halaman profil publik di `/u/[username]`.

Stack: **Next.js 15 App Router** · TypeScript · TailwindCSS · Prisma (PostgreSQL) · Supabase Storage · Auth.js v5 · Framer Motion · react-masonry-css.

Sumber desain berasal dari prototype HTML/JSX di folder induk (lihat `../PhotoGallery.html` dan `../uploads/photogallery/SPEC.md`).

---

## 1. Prasyarat

- Node.js 20+
- npm 10+
- Akun **Neon** (atau Postgres lokal) untuk database
- Akun **Supabase** (untuk storage foto) — buat project & bucket bernama `photos` dengan akses publik
- (Opsional) Project Google Cloud untuk OAuth Google — jika belum, login email+password tetap jalan

## 2. Install

```bash
cd photogallery
npm install
```

## 3. Konfigurasi env

Salin `.env.example` ke `.env` dan isi:

```env
# Database (dari dashboard Neon)
DATABASE_URL="postgresql://USER:PASS@HOST/DB?sslmode=require"

# Auth.js
AUTH_SECRET="hasil_openssl_rand_base64_32"
AUTH_URL="http://localhost:3000"

# Google OAuth (opsional)
AUTH_GOOGLE_ID="..."
AUTH_GOOGLE_SECRET="..."

# Supabase (dari Project Settings > API)
SUPABASE_URL="https://xxxxx.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="eyJ..."   # JANGAN expose ke client
SUPABASE_BUCKET="photos"
```

> `AUTH_SECRET` bisa di-generate dengan:
> - Linux/macOS: `openssl rand -base64 32`
> - Windows PowerShell: `[Convert]::ToBase64String((1..32 | %% { Get-Random -Maximum 256 }))` — atau pakai any 32-char string acak

Untuk Google OAuth, tambahkan `http://localhost:3000/api/auth/callback/google` ke "Authorized redirect URIs" di Google Cloud Console.

Untuk Supabase, buat bucket bernama `photos` di Storage, set Public.

## 4. Migrasi database & seed

```bash
npx prisma migrate dev --name init
npm run db:seed   # opsional — bikin 4 user demo + 18 foto placeholder
```

Akun demo dari seed (password: `password123`):
- `aldi@photogallery.test`
- `sarah@photogallery.test`
- `rendra@photogallery.test`
- `maya@photogallery.test`

## 5. Jalankan dev

```bash
npm run dev
```

Buka http://localhost:3000

## 6. Fitur P0 yang sudah ada

| ID | Fitur | Rute |
|----|-------|------|
| F-01 | Login email+password | `/login` |
| F-02 | Login Google OAuth (opsional, butuh env) | `/login` |
| F-03 | Homepage gallery (masonry + tag filter) | `/` |
| F-04 | Upload multi-file (drag&drop, kompres di browser) | `/dashboard/upload` |
| F-05 | Lightbox (intercepting route, animasi framer-motion) | klik foto → `/photos/[id]` |
| F-06 | Profil publik | `/u/[username]` |
| F-07 | Dashboard manage foto (edit, delete) | `/dashboard` |
| F-08 | Edit metadata (judul, deskripsi, tag, album) | `/dashboard/photos/[id]/edit` |

Bonus: dark mode toggle (disimpan di localStorage, tanpa flash).

## 7. Catatan teknis

- **Foto tanpa imageUrl**: data dari seed sengaja tanpa URL gambar — pada UI akan ditampilkan placeholder gradient + grain (sama dengan prototype). Upload foto baru lewat `/dashboard/upload` setelah Supabase di-setup untuk lihat foto nyata.
- **Owner check** dilakukan di semua mutasi foto (`src/server/actions/photos.ts`).
- **Image domains** untuk `next/image`: lihat `next.config.js` — pastikan domain Supabase Anda cocok dengan pattern `*.supabase.co`.

## 8. Lanjutan (P1+)

Belum dibuat: album CRUD lengkap, search global, infinite scroll, edit avatar/username, EXIF display. Lihat `../uploads/photogallery/SPEC.md` untuk daftar lengkap.

## 9. Build & lint

```bash
npm run typecheck
npm run lint
npm run build
```
