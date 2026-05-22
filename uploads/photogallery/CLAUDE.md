# PhotoGallery — CLAUDE.md

## Deskripsi Produk

PhotoGallery adalah website galeri foto publik bergaya Pinterest/Unsplash di mana siapa pun dapat melihat foto tanpa perlu login. Pengguna yang terdaftar dapat meng-upload, mengelola foto pribadi, membuat album, dan memiliki halaman profil publik di `/u/[username]`. Fokus produk adalah pengalaman visual modern, performa cepat, dan UI minimalis-elegan.

## Stack Teknologi

| Lapisan | Teknologi | Versi |
|---------|-----------|-------|
| Framework | Next.js (App Router) | 15.x |
| Bahasa | TypeScript | 5.4+ |
| UI Library | React | 19.x |
| Styling | TailwindCSS | 4.x |
| Komponen | shadcn/ui | latest |
| Animasi | Framer Motion | 11.x |
| Layout galeri | react-masonry-css | 1.0.x |
| Database | PostgreSQL (Neon Serverless) | 15+ |
| ORM | Prisma | 5.x |
| File Storage | Supabase Storage | latest |
| Authentication | Auth.js (NextAuth) | v5 (beta) |
| Image compression | browser-image-compression | 2.x |
| Form | react-hook-form + zod | rhf 7.x / zod 3.x |
| Client state | Zustand (opsional) | 4.x |
| Deployment | Vercel | - |

## Struktur Direktori

```
photogallery/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── (main)/
│   │   │   ├── page.tsx                  # Homepage gallery
│   │   │   ├── u/[username]/page.tsx     # Public profile
│   │   │   ├── albums/[id]/page.tsx      # Public album
│   │   │   └── search/page.tsx
│   │   ├── dashboard/
│   │   │   ├── page.tsx                  # Manage foto
│   │   │   ├── upload/page.tsx
│   │   │   ├── photos/[id]/edit/page.tsx
│   │   │   └── profile/page.tsx
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/route.ts
│   │   │   ├── photos/route.ts
│   │   │   ├── photos/[id]/route.ts
│   │   │   ├── upload/route.ts
│   │   │   ├── albums/route.ts
│   │   │   ├── albums/[id]/route.ts
│   │   │   ├── users/[username]/route.ts
│   │   │   └── search/route.ts
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── gallery/                      # MasonryGrid, PhotoCard
│   │   ├── lightbox/                     # Lightbox, LightboxNav
│   │   ├── upload/                       # Dropzone, UploadProgress
│   │   ├── ui/                           # shadcn/ui components
│   │   └── layout/                       # Navbar, Footer, ThemeToggle
│   ├── lib/
│   │   ├── auth.ts                       # Auth.js config
│   │   ├── db.ts                         # Prisma client singleton
│   │   ├── supabase.ts                   # Supabase storage client
│   │   ├── utils.ts                      # cn() & helpers
│   │   └── validations/                  # zod schemas
│   ├── server/
│   │   ├── actions/                      # Server Actions
│   │   └── queries/                      # Reusable Prisma queries
│   └── types/
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── public/
└── docs/agent_docs/
```

## Perintah

| Perintah | Fungsi |
|----------|--------|
| `npm run dev` | Jalankan Next.js dev server (port 3000) |
| `npm run build` | Build production |
| `npm run start` | Jalankan build production |
| `npm run lint` | ESLint check |
| `npm run typecheck` | `tsc --noEmit` (TypeScript check) |
| `npx prisma migrate dev` | Buat & apply migrasi (dev) |
| `npx prisma generate` | Regenerate Prisma client |
| `npx prisma studio` | Buka GUI database |
| `npx prisma db seed` | Jalankan script seed |

## Aturan Wajib

1. **Server Components by default** — tambahkan `'use client'` HANYA jika butuh state/event handler/browser API.
2. **Validasi semua input** dengan zod schema yang disimpan di `src/lib/validations/`.
3. **Upload foto via Server Action**, validasi MIME type (`image/jpeg`, `image/png`, `image/webp`) dan ukuran maksimum **10 MB per file** sebelum disimpan ke Supabase.
4. **Auth session** WAJIB diakses via helper `auth()` dari Auth.js v5. Jangan pakai `getServerSession` legacy.
5. **Database access HANYA dari server** (Server Component / Server Action / Route Handler). Jangan pernah expose Prisma client ke browser.
6. **Owner check** wajib di setiap mutasi foto/album: `if (photo.userId !== session.user.id) throw new Error('Forbidden')`.
7. **Copywriting UI dalam Bahasa Indonesia** — error message, label, button, empty state. Nama teknis (function/endpoint) tetap Inggris.
8. **Image rendering** wajib pakai `next/image`, dengan domain Supabase di `next.config.js` `images.remotePatterns`.
9. **Form** wajib pakai `react-hook-form` + `zodResolver` — jangan handle form state manual.
10. **Animasi** lewat Framer Motion (jangan CSS animation untuk transisi kompleks); gunakan `prefers-reduced-motion` fallback.

## Dokumentasi Agent

| Dokumen | Tujuan |
|---------|--------|
| [docs/agent_docs/architecture.md](docs/agent_docs/architecture.md) | Arsitektur sistem, alur data, deployment |
| [docs/agent_docs/features_spec.md](docs/agent_docs/features_spec.md) | Spesifikasi fitur detail + acceptance criteria |
| [docs/agent_docs/api_contracts.md](docs/agent_docs/api_contracts.md) | Endpoint, request/response JSON |
| [docs/agent_docs/code_conventions.md](docs/agent_docs/code_conventions.md) | Konvensi kode TypeScript & React |
| [SPEC.md](SPEC.md) | Spesifikasi produk lengkap |
