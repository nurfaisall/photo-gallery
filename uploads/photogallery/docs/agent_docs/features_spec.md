# Features Spec — PhotoGallery

Spesifikasi ultra-detail tiap fitur. Setiap fitur memuat: alur step-by-step, acceptance criteria, edge cases, catatan UI/UX, estimasi kompleksitas (S/M/L/XL).

Mapping ID fitur sesuai SPEC.md.

---

## F-01 — Auth Email + Password (P0, Kompleksitas: M)

### Alur User: Register
1. User akses `/register`.
2. Form: email, password, confirm password, username (auto-suggest dari email prefix).
3. Validasi client (zod): email format, password ≥ 8 char, username `^[a-z0-9_-]{3,20}$`, confirm match.
4. Submit → Server Action `registerUser`:
   - Cek email duplikat → jika ada, return error.
   - Cek username duplikat → jika ada, return error.
   - Hash password dengan bcrypt cost 12.
   - Insert User.
   - Auto sign-in dengan Credentials provider.
   - Redirect ke `/dashboard`.

### Alur User: Login
1. User akses `/login`.
2. Form: email, password.
3. Submit → `signIn('credentials', { email, password })`.
4. Auth.js `authorize` callback: cari user by email, bandingkan bcrypt → return user object atau null.
5. Sukses → redirect `callbackUrl || /dashboard`.
6. Gagal → tampilkan toast "Email atau password salah".

### Acceptance Criteria
- [ ] Register dengan input valid menyimpan user dengan password ter-hash (verifikasi: pull row dari DB, password bukan plaintext).
- [ ] Register gagal dengan pesan jelas jika email/username duplikat.
- [ ] Login response time < 800ms p95.
- [ ] Session JWT expire 30 hari, refresh sliding.
- [ ] Logout (`/api/auth/signout`) menghapus cookie session dan redirect ke `/`.
- [ ] Setelah register sukses, user otomatis login (tanpa harus ke /login lagi).

### Edge Cases
- Email diketik dengan capital → normalize ke lowercase sebelum simpan & lookup.
- Whitespace leading/trailing di email/username → trim.
- User pindah tab saat submit → idempotency: button disabled selama in-flight.
- DB connection timeout → return error generik "Coba lagi nanti", log detail server-side.
- Username = reserved word (`admin`, `dashboard`, `api`, `login`, `u`) → reject (whitelist di config).

### UI/UX
- Form di tengah layar, max-width 400px, card shadcn/ui `<Card>`.
- Tombol "Masuk dengan Google" di atas form (atau bawah dengan separator).
- Inline error per field (di bawah input, text-destructive).
- Link silang: "/login" → "Belum punya akun? Daftar" dan sebaliknya.
- Loading spinner di tombol saat submit.

---

## F-02 — Auth Google OAuth (P0, Kompleksitas: S)

### Alur User
1. Klik tombol "Masuk dengan Google" di `/login` atau `/register`.
2. Redirect ke Google consent screen.
3. Setelah consent → callback `/api/auth/callback/google`.
4. Auth.js handle: cek email exist?
   - **Yes**: link OAuth account ke user existing (Account table).
   - **No**: create User baru, generate `username` unik (e.g. `aldi-fotografer-x4k2`).
5. Redirect ke `/dashboard`.

### Acceptance Criteria
- [ ] Klik Google → consent screen muncul dalam < 500ms.
- [ ] Setelah consent, user di `/dashboard` dalam < 2 detik p95.
- [ ] Username unik (tidak ada collision di DB).
- [ ] Avatar dari Google `picture` claim disimpan di `User.image`.
- [ ] User existing (email match) tidak duplikat — di-link ke OAuth account.

### Edge Cases
- User cancel consent → redirect kembali ke `/login` dengan error toast "Login dibatalkan".
- Google email belum verified → reject, error "Verifikasi email Google Anda dulu".
- Username generated > 20 char → truncate.

### UI/UX
- Tombol Google: putih, border, logo Google official di kiri, text "Masuk dengan Google".
- Mengikuti brand guideline Google.

---

## F-03 — Public Homepage Gallery (P0, Kompleksitas: L)

### Alur User
1. Visitor (anon/login) buka `/`.
2. Server Component fetch 30 foto pertama: `getPublicPhotos({ limit: 30, cursor: null })`.
3. Render `<MasonryGrid>` dengan `<PhotoCard>`.
4. User scroll → trigger Intersection Observer di sentinel bawah.
5. Client fetch `/api/photos?cursor={lastCursor}&limit=30` → append.
6. Klik foto → buka lightbox via intercepting route.

### Acceptance Criteria
- [ ] Halaman load tanpa login.
- [ ] Layout responsif:
  - ≥ 1280px: 5 kolom
  - ≥ 1024px: 4 kolom
  - ≥ 768px: 3 kolom
  - ≥ 640px: 2 kolom
  - < 640px: 1 kolom
- [ ] LCP < 2.5 detik (Lighthouse simulasi 4G).
- [ ] CLS < 0.05 (gambar punya width/height eksplisit).
- [ ] Infinite scroll trigger pada 80% scroll, fetch tidak duplicate (debounce / loading flag).
- [ ] Skeleton loading dengan aspect ratio matching saat fetch.
- [ ] Stop infinite scroll & tampil "Tidak ada foto lagi" saat `nextCursor === null`.

### Edge Cases
- DB kosong → empty state dengan ilustrasi & CTA "Daftar untuk upload foto pertama".
- Network error saat infinite scroll → tombol "Muat ulang" di posisi sentinel.
- User scroll sangat cepat → multiple fetch in-flight: hanya proses request paling akhir.

### UI/UX
- Padding container 16px mobile, 24px desktop.
- Gap antar foto: 16px.
- Hover (desktop): `scale(1.02)`, shadow xl, transisi 200ms.
- Mobile: tap → langsung lightbox (no hover state).

---

## F-04 — Upload Foto (P0, Kompleksitas: XL)

### Alur User
1. User akses `/dashboard/upload`.
2. Tampil `<Dropzone>` dengan area dashed border, ikon upload, text "Tarik foto ke sini atau klik untuk pilih".
3. User drop / pilih multi-file (max 10).
4. Client-side untuk setiap file:
   a. Validasi MIME & size → reject dengan toast jika invalid.
   b. Tampilkan card preview (thumbnail, nama, status: queued).
   c. Compress dengan browser-image-compression.
   d. Update status: compressing → uploading.
   e. POST ke `/api/upload` dengan FormData (1 file per request untuk track progress).
   f. Update progress bar (XHR `progress` event).
   g. Sukses → status: done, tampilkan checkmark.
   h. Gagal → status: error, tombol Retry.
5. Setelah semua sukses (atau user klik "Selesai"):
   - Jika 1 foto → redirect `/dashboard/photos/{id}/edit`.
   - Jika multi → redirect `/dashboard` dengan toast "X foto berhasil di-upload".

### Acceptance Criteria
- [ ] Drag & drop & file picker keduanya berfungsi.
- [ ] Max 10 file per batch (UI tolak dengan toast jika lebih).
- [ ] Validasi client: MIME `image/jpeg|png|webp`, size ≤ 10 MB original.
- [ ] Validasi server: ulang validasi MIME (cek magic bytes via `file-type` lib) & size.
- [ ] Kompresi mengurangi ukuran ≥ 50% untuk foto 5 MB.
- [ ] Progress per file akurat (0-100%).
- [ ] Total waktu (compress + upload + insert DB) < 3 detik untuk 1 foto 5 MB pada 10 Mbps.
- [ ] Error 1 file tidak membatalkan yang lain.
- [ ] Storage key format: `{userId}/{nanoid}.{ext}`, ekstensi sesuai mime.
- [ ] Width & height disimpan di DB dari hasil probe server-side.

### Edge Cases
- File HEIC dari iPhone → tolak dengan pesan "Format tidak didukung, convert ke JPG dulu" (atau autoconvert di V2).
- File corrupted → server validasi gagal, return 400 dengan pesan jelas.
- User tutup tab saat upload → request ter-abort, file tidak masuk DB (transaksi atomic).
- Quota Supabase habis → return 507, toast "Storage penuh, hubungi admin".
- File dengan EXIF orientation → respect orientation saat compress.
- Filename mengandung unicode/emoji → diabaikan (pakai nanoid).
- User offline mid-upload → retry button.

### UI/UX
- Dropzone berubah warna saat dragover (border-primary).
- Animasi drop: file slide-in ke list.
- Card per file: thumbnail kiri 80x80, info tengah (nama, size original→compressed), aksi kanan (cancel/retry).
- Progress bar warna primary, height 4px.
- Status badge: queued (gray), compressing (yellow), uploading (blue), done (green), error (red).

---

## F-05 — Lightbox View (P0, Kompleksitas: L)

### Alur User
1. Klik foto di gallery / profile / album.
2. URL berubah ke `/photos/[id]` (intercepting route → modal).
3. Lightbox fade in + foto scale dari posisi card (Framer Motion `layoutId`).
4. Body scroll terkunci.
5. Tampil: foto besar (max 90vh), info bar (title, username link, description, tags), action bar (download, close).
6. User navigasi: tombol prev/next, keyboard arrow, swipe horizontal mobile.
7. Klik backdrop / Esc / tombol X → close, animasi reverse.
8. URL kembali ke previous (back navigation).

### Acceptance Criteria
- [ ] Klik foto → modal terbuka < 300ms.
- [ ] Foto resolusi besar (next/image dengan `sizes="90vw"`) load progresif (blur placeholder).
- [ ] Info: title, `@username` (link ke `/u/{username}`), description, tags (clickable → filter).
- [ ] Tombol Download memicu download dengan filename `{title-slug}.jpg`.
- [ ] Keyboard: `←` previous, `→` next, `Esc` close.
- [ ] Mobile swipe horizontal (threshold 50px) untuk prev/next.
- [ ] Body scroll terkunci selama lightbox terbuka (CSS `overflow: hidden` di `<body>`).
- [ ] URL `/photos/[id]` shareable: paste & reload → render full page (bukan modal) sebagai fallback dengan layout konsisten.

### Edge Cases
- Foto pertama di list → tombol prev disabled.
- Foto terakhir → tombol next disabled (atau loop ke awal? Default: disabled).
- Direct visit `/photos/[id]` tanpa context list → render standalone page tanpa prev/next.
- Foto sudah dihapus → 404 page.
- Description sangat panjang → max-height + scroll dalam panel info.

### UI/UX
- Backdrop: semi-transparent black 90% opacity.
- Foto centered, max-width 90vw, max-height 90vh, `object-fit: contain`.
- Info bar gradient overlay di bawah foto (atau side panel di desktop ≥ lg).
- Tombol close: top-right, ukuran 40x40 untuk touch.
- Tombol prev/next: vertikal-center, hover only di desktop, always visible di mobile.
- Animasi: opacity 0→1 (200ms), scale 0.95→1 dengan layoutId (300ms cubic-bezier).
- Honor `prefers-reduced-motion`: disable animations.

---

## F-06 — Public Profile Page (P0, Kompleksitas: M)

### Alur User
1. Visitor buka `/u/[username]`.
2. Server Component fetch user + first 24 photos.
3. Render header (avatar, name, @username, bio) + tabs (Photos | Albums) + masonry grid.
4. Infinite scroll seperti homepage.
5. Klik tab Albums → tampil grid album cards.

### Acceptance Criteria
- [ ] Accessible tanpa login.
- [ ] Tampilkan: avatar 128x128, display name (h1), @username, bio.
- [ ] Counter foto & album.
- [ ] Empty state per tab: "Belum ada foto" / "Belum ada album".
- [ ] 404 jika username tidak ada.
- [ ] Infinite scroll cursor-based, 24 per batch.
- [ ] Meta tags Open Graph (title, description, image avatar) untuk social sharing.

### Edge Cases
- Username dengan kapital → redirect lowercase (`/u/Aldi` → `/u/aldi`).
- Bio mengandung URL → autolink (rel="nofollow noopener").
- User belum upload avatar → fallback initial circle.
- User tanpa bio → hide bio section, jangan tampilkan empty.

### UI/UX
- Hero header tinggi 240px, avatar overlap bottom.
- Sticky tabs di bawah header saat scroll.
- Loading skeleton untuk grid.

---

## F-07 — Dashboard Manage Foto (P0, Kompleksitas: L)

### Alur User
1. User login → akses `/dashboard`.
2. Tampil grid foto user (filter by album dropdown di top).
3. Hover card → overlay dengan tombol Edit & Delete.
4. Klik Edit → `/dashboard/photos/[id]/edit`.
5. Klik Delete → confirm dialog → Server Action `deletePhoto(id)` → toast sukses.

### Acceptance Criteria
- [ ] Hanya foto milik user login (cek `userId === session.user.id`).
- [ ] Filter by album reload list tanpa full page reload (`useTransition`).
- [ ] Edit form pre-filled, save < 500ms p95, redirect kembali ke dashboard.
- [ ] Delete: hapus DB record + Supabase file, atomic. Toast sukses.
- [ ] Empty state CTA "Upload Foto Pertama Anda" → link ke `/dashboard/upload`.
- [ ] Pagination 24 per halaman dengan tombol "Muat lebih banyak".

### Edge Cases
- User coba akses `/dashboard/photos/{idOrangLain}/edit` → redirect 404 (jangan beri tahu foto milik orang lain).
- Delete file Supabase gagal (network) → tetap rollback DB delete via try/catch.
- Album dropdown: opsi "Semua" + opsi "Tanpa album".

### UI/UX
- Layout 2 panel: sidebar kiri (filter, stats), grid kanan.
- Card hover: overlay gelap 60% + tombol di tengah.
- Confirm delete: dialog shadcn `<AlertDialog>` dengan tombol "Batal" & "Hapus" (destructive variant).

---

## F-08 — Photo Metadata Edit (P0, Kompleksitas: M)

### Alur User
1. User di `/dashboard/photos/[id]/edit`.
2. Form react-hook-form + zod, fields: title, description, tags (TagsInput), album (Select).
3. Submit → Server Action `updatePhoto(id, data)`:
   - Validasi ownership.
   - Upsert tags (find by slug, create jika belum ada).
   - Hapus PhotoTag lama, insert baru (atau diff).
   - Update Photo record.
4. Toast sukses, redirect ke `/dashboard`.

### Acceptance Criteria
- [ ] Title required (1-100 char). Error inline jika gagal.
- [ ] Description optional, max 500 char dengan counter.
- [ ] Tags max 10, tiap tag 2-30 char, auto-slugify ke `lowercase-dash`.
- [ ] Tag input: ketik + Enter / koma → tambah chip. Klik X di chip → hapus.
- [ ] Album dropdown menampilkan album user + opsi "Tanpa album".
- [ ] Submit < 500ms p95.

### Edge Cases
- Tag mengandung spasi → slugify (`Sunset Bali` → `sunset-bali`).
- Duplicate tag input → ignored.
- Tag dengan special char → strip non-alphanumeric.
- User edit tanpa perubahan → tetap submit OK (idempotent).

### UI/UX
- Form 2 kolom di desktop: kiri foto preview (sticky), kanan field.
- Tag chips dengan warna primary muted.
- Save button sticky bottom.

---

## F-09 — Album / Koleksi (P1, Kompleksitas: M)

### Alur User
1. User di `/dashboard/albums` → list albums + tombol "Buat Album".
2. Klik buat → dialog form (title, description).
3. Setelah create → redirect ke `/dashboard/albums/[id]/manage`.
4. Tambah foto: dialog "Pilih foto" dengan grid foto user, multi-select, simpan.
5. Halaman publik `/albums/[id]` tampil masonry foto dalam album.

### Acceptance Criteria
- [ ] Title 3-80 char, required.
- [ ] Description optional, max 300 char.
- [ ] Cover photo otomatis = foto pertama (atau bisa di-set manual).
- [ ] Foto bisa pindah album (drag & drop opsional, atau via Edit Photo).
- [ ] Album publik accessible tanpa login.
- [ ] Hapus album: foto tidak terhapus, hanya `albumId` di-set null (SetNull cascade).

### Edge Cases
- Album kosong → empty state.
- User hapus foto cover → cover otomatis ke foto berikutnya, atau null jika album kosong.

### UI/UX
- Album card: cover image 16:9, title overlay bawah, count foto.
- Halaman album: header dengan title + description + author.

---

## F-10 — Search (P1, Kompleksitas: M)

### Alur User
1. User ketik di search input di navbar.
2. Debounce 300ms.
3. Fetch `GET /api/search?q={query}` → return foto, user, tag matches.
4. Tampil dropdown autocomplete (3 section: Foto, User, Tag).
5. Klik hasil → navigate ke detail.
6. Atau Enter → halaman `/search?q=` dengan hasil lengkap.

### Acceptance Criteria
- [ ] Query min 2 char.
- [ ] Response < 500ms p95.
- [ ] Highlight match di dropdown.
- [ ] Halaman `/search` dengan tab: Foto / User / Album.
- [ ] Empty state "Tidak ditemukan" jika 0 hasil.

### Edge Cases
- Query mengandung SQL meta char → parameterized via Prisma (aman).
- Query whitespace only → ignore.
- Multi-word: AND match.

### UI/UX
- Dropdown max-height 400px, scroll.
- Search icon kiri input, clear (X) kanan saat ada value.
- Keyboard: arrow nav, Enter select.

---

## F-11 — Filter by Tag (P1, Kompleksitas: S)

### Alur User
1. User klik tag chip di lightbox / profile / homepage.
2. Navigate ke `/?tag={slug}`.
3. Server filter foto via PhotoTag join.
4. Tampil indikator "Filter: #{tag} [X clear]" di top.
5. Klik X → reset, navigate ke `/`.

### Acceptance Criteria
- [ ] URL query param `tag` jadi source of truth (shareable).
- [ ] Indikator filter aktif jelas.
- [ ] Tombol clear berfungsi.
- [ ] Empty state jika tag tidak punya foto.

### Edge Cases
- Tag tidak ada di DB → empty state, tetap render UI normal.

---

## F-12 — Dark Mode (P1, Kompleksitas: S)

### Alur User
1. User klik toggle di navbar (icon moon/sun).
2. Theme cycle: system → light → dark → system.
3. State disimpan di `localStorage.theme`.
4. Pre-render script di `<head>` set class `<html>` sebelum hydration (anti-flash).

### Acceptance Criteria
- [ ] No flash of wrong theme on reload.
- [ ] Default = system preference.
- [ ] Tailwind dark variant berfungsi (`dark:bg-zinc-900` dll).
- [ ] Lightbox & komponen overlay tetap konsisten di kedua mode.

### UI/UX
- Tombol icon dengan animasi rotate saat toggle.

---

## F-13 — Infinite Scroll (P1, Kompleksitas: M)

### Implementasi
- Sentinel `<div ref={ref} />` di akhir grid.
- `useIntersectionObserver` trigger fetch saat visible.
- Cursor pagination: cursor = `{createdAt}_{id}` base64-encoded.

### Acceptance Criteria
- [ ] Fetch trigger pada 80% scroll.
- [ ] Loading indicator saat fetch.
- [ ] Stop saat `nextCursor === null`, tampil "Sudah sampai bawah".
- [ ] Tidak duplicate fetch saat scroll cepat.

### Edge Cases
- Foto baru ditambah saat user scroll → tidak masuk current list (acceptable).
- Network error → tombol "Muat ulang".

---

## F-14 — Edit Profile (P1, Kompleksitas: M)

### Alur User
1. User di `/dashboard/profile`.
2. Form: avatar upload, display name, username, bio.
3. Submit → Server Action `updateProfile`:
   - Cek username unik (jika berubah).
   - Upload avatar baru ke Supabase (delete lama).
   - Update User record.
   - revalidatePath profile.

### Acceptance Criteria
- [ ] Username 3-20 char regex `^[a-z0-9_-]+$`, unik.
- [ ] Bio max 200 char.
- [ ] Avatar upload max 2 MB, di-resize ke 256x256 sebelum simpan.
- [ ] Email tidak bisa diubah di V1.

### Edge Cases
- Username sama dengan reserved word → reject.
- User cancel upload avatar → file lama tetap.

---

## F-15 — Animations (P1, Kompleksitas: M)

### Detail Animasi
| Element | Animasi |
|---------|---------|
| PhotoCard hover | scale 1.02, shadow elevate, 200ms ease-out |
| Page transition | Fade 150ms (Framer `<AnimatePresence>` di layout) |
| Lightbox open | layoutId shared element + opacity, 300ms cubic-bezier |
| Lightbox close | reverse |
| Modal/Dialog | Scale 0.95→1 + fade, 200ms |
| Toast | Slide-in from right, 200ms |
| Tab switch | Underline slide (`<motion.span layoutId>`) |
| Skeleton | Shimmer animation 1.5s loop |

### Acceptance Criteria
- [ ] Honor `prefers-reduced-motion: reduce` → disable animations (cek dengan `useReducedMotion`).
- [ ] FPS > 55 saat animasi (Chrome DevTools Performance).
- [ ] No layout shift dari animasi.

---

## Catatan Lintas Fitur

### Loading States
- Selalu sediakan `loading.tsx` di tiap route segment penting.
- Skeleton UI matching layout (jangan generic spinner di tengah halaman).

### Error States
- `error.tsx` di tiap route segment dengan tombol "Coba lagi" (`reset()`).
- Server Action error → return `{ success: false, error: 'message-id' }`, client tampilkan toast.

### Toasts
- Pakai shadcn `<Sonner>` (atau `<Toast>`).
- Posisi: top-right desktop, top-center mobile.

### Accessibility
- Semua image: `alt` text dari `photo.title`.
- Modal: trap focus, restore focus on close.
- Dialog: `role="dialog"`, `aria-modal="true"`.
- Tombol icon-only: `aria-label`.

### Internationalization
- V1 hanya Bahasa Indonesia. Hindari hard-code string di komponen presentational; centralize di `src/lib/i18n/id.ts` jika ekspansi diharapkan.
