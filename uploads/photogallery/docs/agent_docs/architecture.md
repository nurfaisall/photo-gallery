# Architecture — PhotoGallery

## 1. Diagram Sistem (High-Level)

```
                      ┌─────────────────────────────┐
                      │   Browser (Next.js Client)  │
                      │  - React Server Components  │
                      │  - Client Components ('use  │
                      │    client'): Lightbox,      │
                      │    Dropzone, ThemeToggle    │
                      │  - browser-image-compression│
                      └──────────────┬──────────────┘
                                     │ HTTPS
                                     │ (RSC stream / fetch / multipart)
                                     ▼
            ┌─────────────────────────────────────────────┐
            │     Next.js Server (Vercel Edge / Node)      │
            │  ┌─────────────────────────────────────────┐ │
            │  │  App Router (RSC + Route Handlers +     │ │
            │  │              Server Actions)             │ │
            │  └─────────────────────────────────────────┘ │
            │       │              │                  │    │
            │       ▼              ▼                  ▼    │
            │  ┌────────┐  ┌──────────────┐  ┌────────────┐│
            │  │Auth.js │  │ Prisma Client│  │ Supabase   ││
            │  │  v5    │  │              │  │  SDK (svc) ││
            │  └────┬───┘  └──────┬───────┘  └─────┬──────┘│
            └───────┼─────────────┼─────────────────┼──────┘
                    │             │                 │
                    │             ▼                 │
                    │   ┌──────────────────┐        │
                    └──▶│  Neon Postgres   │        │
                        │  (sessions, user │        │
                        │  photos, albums, │        │
                        │  tags)           │        │
                        └──────────────────┘        │
                                                    ▼
                                          ┌──────────────────┐
                                          │ Supabase Storage │
                                          │  bucket: photos  │
                                          │  (public read)   │
                                          └──────────────────┘
```

## 2. Komponen Sistem

### 2.1 Frontend (Next.js Client)

| Komponen | Tipe | Tujuan |
|----------|------|--------|
| `<Navbar>` | Server | Logo, search, theme toggle, user menu |
| `<MasonryGrid>` | Server (wrapper) → Client (`react-masonry-css`) | Layout galeri |
| `<PhotoCard>` | Server | Render satu foto + hover overlay |
| `<Lightbox>` | Client | Modal fullscreen, keyboard nav, swipe |
| `<Dropzone>` | Client | Drag & drop multi-file, kompresi |
| `<UploadProgress>` | Client | Progress bar per file |
| `<ThemeToggle>` | Client | Dark mode (localStorage) |
| `<TagsInput>` | Client | Multi-tag input form |

### 2.2 Backend (Next.js Server)

- **App Router**: `src/app/**` — kombinasi RSC, Route Handler (`route.ts`), Server Action (`'use server'`).
- **Server Actions** (`src/server/actions/`) — operasi mutasi (upload, edit, delete) dipanggil langsung dari form.
- **Route Handlers** (`src/app/api/`) — endpoint REST untuk client fetch & 3rd party (Auth.js callback).
- **Queries** (`src/server/queries/`) — fungsi reusable untuk read data via Prisma (di-share antara RSC & Route Handler).

### 2.3 Database — Neon Postgres

- Serverless Postgres dengan auto-scaling.
- Connection string di env `DATABASE_URL` (dengan `?pgbouncer=true&connection_limit=1` untuk serverless function compat).
- Pool ke `prisma.$extends` singleton untuk hindari connection exhaust.

### 2.4 File Storage — Supabase Storage

- Bucket: `photos` (public read, authenticated write).
- Path convention: `{userId}/{nanoid}.{ext}` (mis. `clxn123/abc456.jpg`).
- Service role key (`SUPABASE_SERVICE_KEY`) untuk write dari server.
- Public URL pattern: `https://{project}.supabase.co/storage/v1/object/public/photos/{path}`.
- Avatar disimpan di bucket terpisah: `avatars/{userId}/avatar.jpg`.

### 2.5 Auth — Auth.js v5

- Strategy: JWT (stateless), session cookie `__Secure-authjs.session-token`.
- Providers: `Credentials` (email+password) dan `Google`.
- Adapter: Prisma adapter (`@auth/prisma-adapter`) untuk simpan Account, Session, VerificationToken.
- Helper `auth()` di `src/lib/auth.ts` digunakan di seluruh server code.

## 3. Alur Data

### 3.1 Upload Foto (write)

```
1. User drop file di <Dropzone> (Client Component)
2. Validasi MIME & size client-side (< 10MB, image/*)
3. Compress via browser-image-compression
   - maxSizeMB: 1.5
   - maxWidthOrHeight: 2048
   - useWebWorker: true
4. POST /api/upload (multipart/form-data, multi-file)
5. Server Route Handler:
   a. Cek session via auth() → require login
   b. Validasi ulang MIME & size (server-side, jangan trust client)
   c. Generate storageKey = `{userId}/{nanoid}.{ext}`
   d. Upload buffer ke Supabase Storage
   e. Get publicUrl
   f. Read width/height dari sharp/probe-image-size
   g. Prisma create Photo record
   h. revalidatePath('/') & revalidatePath(`/u/{username}`)
6. Response: { success, data: [{id, imageUrl}] }
7. Client redirect ke /dashboard atau halaman edit metadata
```

### 3.2 Read Homepage Gallery (read)

```
1. Browser request GET /
2. Next.js render src/app/(main)/page.tsx (Server Component)
3. Server Component panggil queries/getPublicPhotos(cursor, limit)
4. Prisma findMany dengan select + orderBy createdAt desc
5. Data mengalir ke component → MasonryGrid → PhotoCard
6. RSC stream ke browser, foto di-render via next/image
7. Client side: hydrate → infinite scroll listener aktif
8. Saat scroll trigger → fetch GET /api/photos?cursor=... → append
```

### 3.3 Lightbox via Intercepting Route

```
1. User klik PhotoCard → Link href="/photos/[id]"
2. Next.js intercept dengan parallel route (.)photos/[id]
3. Modal Lightbox di-mount over halaman saat ini (URL berubah, context tetap)
4. Foto detail di-fetch via RSC (cached)
5. Direct visit /photos/[id] → render full page (bukan modal) sebagai fallback
```

### 3.4 Delete Foto (mutasi terotorisasi)

```
1. User klik Delete di Dashboard
2. Confirm modal → Server Action deletePhoto(id) (`'use server'`)
3. auth() → ambil session.user.id
4. Prisma findUnique photo → cek photo.userId === session.user.id
5. Jika tidak match → throw 'Forbidden' (handle di error boundary)
6. Supabase storage.remove([photo.storageKey])
7. Prisma delete photo (Cascade hapus PhotoTag)
8. revalidatePath('/dashboard') + revalidatePath('/')
9. Return { success: true }
```

## 4. Strategi Caching

### 4.1 Next.js Data Cache
- `getPublicPhotos()` → tag `photos:public`. `revalidateTag('photos:public')` saat upload/delete.
- `getUserProfile(username)` → tag `user:{username}`. `revalidateTag('user:{username}')` saat update profile.
- `getAlbumDetail(id)` → tag `album:{id}`.

### 4.2 ISR (Incremental Static Regeneration)
- Halaman `/u/[username]` di-set `export const revalidate = 60` (regen tiap 60 detik).
- Halaman `/albums/[id]` `revalidate = 120`.

### 4.3 Browser Cache
- `next/image` otomatis pasang Cache-Control 1 tahun untuk image yang dioptimasi.
- Static assets di `/public` di-cache via Vercel CDN.

### 4.4 Supabase CDN
- Bucket public di-serve via Supabase CDN dengan `cacheControl: 31536000` (1 tahun).

## 5. Image Optimization

- `next/image` dengan domain Supabase di `next.config.ts`:
  ```ts
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '*.supabase.co', pathname: '/storage/v1/object/public/**' }
    ],
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 31536000,
  }
  ```
- Sizes attribute: `(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw` untuk masonry.
- `placeholder="blur"` dengan `blurDataURL` (generate base64 small di server saat insert).

## 6. Strategi Autentikasi

### 6.1 Konfigurasi Auth.js v5
- File: `src/lib/auth.ts` export `{ handlers, auth, signIn, signOut }`.
- Session strategy: `jwt` (stateless).
- `callbacks.jwt`: tambahkan `userId` & `username` ke token.
- `callbacks.session`: expose `userId` & `username` ke `session.user`.

### 6.2 Middleware Protection
- File: `src/middleware.ts`. Cek path `/dashboard/**` → require session, else redirect `/login?callbackUrl={origin}`.

### 6.3 Server-side Check
- Setiap Server Action / Route Handler mutasi:
  ```ts
  const session = await auth()
  if (!session?.user?.id) throw new Error('Unauthorized')
  ```
- Owner check eksplisit untuk resource.

### 6.4 Password Hashing
- `bcrypt` (cost factor 12) untuk Credentials provider.
- Verify di `authorize` callback Credentials.

## 7. Keamanan

| Area | Mitigasi |
|------|----------|
| **CSRF** | Built-in Auth.js (token verification per request). |
| **XSS** | Sanitize bio/description dengan `DOMPurify` saat render rich text. Default escape JSX. |
| **SQL Injection** | Prisma parameterized queries (tidak ada raw query). |
| **File upload** | Validasi MIME (whitelist `image/jpeg`, `image/png`, `image/webp`), max 10 MB, sanitize filename (gunakan nanoid, abaikan original name). |
| **Rate limit** | Upstash Redis rate limit di `/api/upload` (10 req/menit/user) — opsional V1. |
| **Secrets** | Semua secret di env Vercel. Tidak ada `NEXT_PUBLIC_` untuk service key. |
| **CORS** | Supabase bucket public read, tidak perlu CORS custom untuk image. API CORS default Next.js (same-origin). |
| **Session hijack** | `httpOnly`, `secure`, `sameSite: 'lax'` cookie (default Auth.js). |
| **Authorization** | Owner check wajib di setiap mutasi resource. |
| **Image hotlinking** | Set referrer policy `strict-origin-when-cross-origin` di `next.config.ts` headers. |

## 8. Deployment Strategy

### 8.1 Hosting
- **Vercel** untuk Next.js app (deploy via GitHub integration).
- **Neon** untuk Postgres (free tier sufficient untuk personal project).
- **Supabase** untuk Storage (free tier 1 GB).

### 8.2 Environment Variables (Vercel)

| Key | Tujuan | Wajib? |
|-----|--------|--------|
| `DATABASE_URL` | Neon connection string (pooler) | Yes |
| `DIRECT_URL` | Neon direct (untuk migrasi) | Yes |
| `NEXTAUTH_SECRET` | Auth.js JWT secret (32+ char random) | Yes |
| `NEXTAUTH_URL` | Production URL (e.g. https://photogallery.app) | Yes |
| `GOOGLE_CLIENT_ID` | OAuth credential | Yes |
| `GOOGLE_CLIENT_SECRET` | OAuth credential | Yes |
| `SUPABASE_URL` | https://{ref}.supabase.co | Yes |
| `SUPABASE_ANON_KEY` | Public anon key (untuk read URL) | Yes |
| `SUPABASE_SERVICE_KEY` | Service role (server-only, write) | Yes |
| `UPSTASH_REDIS_URL` | Rate limit (opsional V1) | No |
| `UPSTASH_REDIS_TOKEN` | Rate limit (opsional V1) | No |

### 8.3 Build Pipeline (Vercel default)
1. `npm install` (dengan cache)
2. `npx prisma generate` (postinstall hook)
3. `npm run build` → `next build` (juga jalankan `prisma migrate deploy` di custom step)
4. Deploy ke Vercel edge

### 8.4 Database Migration
- Dev: `npx prisma migrate dev --name <feature>` (commit folder `migrations/`)
- Prod: `npx prisma migrate deploy` di build step (`vercel.json` `buildCommand`).

### 8.5 Rollback
- Vercel instant rollback ke deployment sebelumnya.
- DB migration rollback manual: revert SQL via Neon branch atau `prisma migrate resolve`.

## 9. Observability (V1 minimal)

- **Vercel Analytics** untuk Web Vitals (LCP, FID, CLS).
- **Vercel Logs** untuk error server-side.
- **Sentry** opsional V1.5.
- Health check endpoint `GET /api/health` → cek DB ping.

## 10. Skalabilitas Note

- Bottleneck pertama yang diharapkan: storage Supabase (1 GB free). Mitigasi: hard cap 100 foto/user atau migrasi ke Cloudflare R2 di V2.
- Neon serverless auto-scale untuk read; write masih single instance — cukup untuk skala personal project.
- Image transform: gunakan Vercel image optimization (built-in). Jika quota melebihi, migrasi ke Cloudflare Images atau imgix di V2.
