# Code Conventions — PhotoGallery

Dokumen ini wajib dipatuhi seluruh kontributor (manusia & AI). Reviewer akan menolak PR yang melanggar.

## 1. TypeScript

### 1.1 Strict Mode
- `tsconfig.json` wajib `"strict": true`, `"noUncheckedIndexedAccess": true`.
- Tidak ada `any`. Pakai `unknown` jika tipe tidak diketahui, lalu narrow.
- Hindari non-null assertion (`!`). Pakai narrowing atau `??`.

### 1.2 Type vs Interface
- `type` untuk: props komponen, alias, union, intersection.
- `interface` untuk: public API yang bisa di-extend (jarang di codebase ini).

```ts
// GOOD
type PhotoCardProps = {
  photo: Photo
  priority?: boolean
}

// AVOID untuk props internal
interface PhotoCardProps { ... }
```

### 1.3 Import Type
- Gunakan `import type` untuk type-only:
```ts
import type { Photo } from '@prisma/client'
import { z } from 'zod'
```

---

## 2. Naming Conventions

| Element | Style | Contoh |
|---------|-------|--------|
| Komponen React | PascalCase | `PhotoCard`, `Lightbox` |
| File komponen `.tsx` | PascalCase | `PhotoCard.tsx` |
| File utility `.ts` | kebab-case | `image-utils.ts`, `format-date.ts` |
| File route App Router | lowercase | `page.tsx`, `layout.tsx`, `route.ts` |
| Function | camelCase | `getPublicPhotos`, `compressImage` |
| Variable | camelCase | `photoList`, `isUploading` |
| Constant | UPPER_SNAKE | `MAX_FILE_SIZE`, `RESERVED_USERNAMES` |
| Hook | camelCase, prefix `use` | `useInfiniteScroll`, `useTheme` |
| Type / Type alias | PascalCase | `PhotoCardProps`, `UploadResult` |
| Enum | PascalCase, value PascalCase | `PhotoStatus.Pending` |
| Endpoint segment | lowercase, kebab | `/api/photos`, `/api/auth/sign-in` |

### Reserved untuk username (jangan dipakai user)
`admin`, `api`, `auth`, `dashboard`, `login`, `register`, `logout`, `u`, `albums`, `photos`, `search`, `settings`, `help`, `about`, `terms`, `privacy`.

---

## 3. Folder Structure Rules

```
src/
├── app/               # Routes only — minimal logic, delegate ke server/queries
├── components/        # UI presentational + smart components
│   ├── ui/            # shadcn/ui primitives
│   ├── gallery/       # Domain: gallery
│   ├── lightbox/
│   ├── upload/
│   └── layout/        # Navbar, Footer
├── lib/               # Pure utilities + config
│   ├── auth.ts
│   ├── db.ts
│   ├── supabase.ts
│   ├── utils.ts
│   ├── constants.ts
│   └── validations/   # Zod schemas (shared client+server)
├── server/
│   ├── actions/       # Server Actions ('use server')
│   └── queries/       # Reusable read functions (Prisma queries)
└── types/             # Shared types
```

**Rules**:
- Jangan import `server/` dari Client Component.
- Jangan import Prisma client (`@/lib/db`) dari Client Component (build error).
- `lib/validations/` boleh di-import keduanya (zod schema isomorphic).

---

## 4. Server vs Client Component

### Default: Server Component
- Semua komponen di `app/` adalah Server Component by default.
- Hanya tambahkan `'use client'` jika **harus**.

### Tambahkan `'use client'` HANYA jika butuh:
- React hooks (`useState`, `useEffect`, `useRef`, dll)
- Event handler (`onClick`, `onSubmit`, dll)
- Browser API (`window`, `localStorage`, `IntersectionObserver`)
- Library client-only (Framer Motion `motion.*`, `react-dropzone`)

### Pattern: Wrap minimal client island
```tsx
// app/(main)/page.tsx — Server Component
import { getPublicPhotos } from '@/server/queries/photos'
import { GalleryClient } from '@/components/gallery/GalleryClient'

export default async function HomePage() {
  const initial = await getPublicPhotos({ limit: 30 })
  return <GalleryClient initialPhotos={initial.photos} initialCursor={initial.nextCursor} />
}

// components/gallery/GalleryClient.tsx
'use client'
import { useState } from 'react'
// ...
```

---

## 5. Server Actions

### Pola Standar
```ts
// src/server/actions/photo.ts
'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { revalidatePath } from 'next/cache'
import { updatePhotoSchema } from '@/lib/validations/photo'

type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: { code: string; message: string; fields?: Record<string, string> } }

export async function updatePhoto(id: string, input: unknown): Promise<ActionResult<{ id: string }>> {
  const session = await auth()
  if (!session?.user?.id) {
    return { success: false, error: { code: 'UNAUTHORIZED', message: 'Login dulu.' } }
  }

  const parsed = updatePhotoSchema.safeParse(input)
  if (!parsed.success) {
    return {
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Data tidak valid.',
        fields: parsed.error.flatten().fieldErrors as Record<string, string>,
      },
    }
  }

  const photo = await db.photo.findUnique({ where: { id }, select: { userId: true } })
  if (!photo) {
    return { success: false, error: { code: 'NOT_FOUND', message: 'Foto tidak ditemukan.' } }
  }
  if (photo.userId !== session.user.id) {
    return { success: false, error: { code: 'FORBIDDEN', message: 'Bukan foto Anda.' } }
  }

  await db.photo.update({ where: { id }, data: parsed.data })
  revalidatePath('/dashboard')
  revalidatePath(`/u/${session.user.username}`)
  return { success: true, data: { id } }
}
```

### Aturan
- Return type wajib `ActionResult<T>` discriminated union.
- Jangan throw di Server Action, return error object.
- `auth()` paling atas, lalu validasi, lalu ownership, lalu mutasi.
- `revalidatePath` setelah mutasi sukses.

---

## 6. Route Handlers

```ts
// src/app/api/photos/[id]/route.ts
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: 'Login dulu.' } },
      { status: 401 }
    )
  }
  const { id } = await params
  const photo = await db.photo.findUnique({ where: { id } })
  if (!photo) {
    return NextResponse.json(
      { success: false, error: { code: 'NOT_FOUND', message: 'Foto tidak ditemukan.' } },
      { status: 404 }
    )
  }
  if (photo.userId !== session.user.id) {
    return NextResponse.json(
      { success: false, error: { code: 'FORBIDDEN', message: 'Bukan foto Anda.' } },
      { status: 403 }
    )
  }

  await db.photo.delete({ where: { id } })
  return new NextResponse(null, { status: 204 })
}
```

### Aturan
- Boleh throw, tangkap di `error.tsx` route segment.
- Wrap response dengan `NextResponse.json(...)`.
- Status code eksplisit.

---

## 7. Form Handling

### Pattern: react-hook-form + zod
```tsx
'use client'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { updatePhotoSchema, type UpdatePhotoInput } from '@/lib/validations/photo'
import { updatePhoto } from '@/server/actions/photo'

export function EditPhotoForm({ photoId, defaultValues }: Props) {
  const form = useForm<UpdatePhotoInput>({
    resolver: zodResolver(updatePhotoSchema),
    defaultValues,
  })

  async function onSubmit(values: UpdatePhotoInput) {
    const result = await updatePhoto(photoId, values)
    if (!result.success) {
      // tampilkan error
      return
    }
    // success
  }

  return <form onSubmit={form.handleSubmit(onSubmit)}> ... </form>
}
```

### Schema Reusable
```ts
// src/lib/validations/photo.ts
import { z } from 'zod'

export const updatePhotoSchema = z.object({
  title: z.string().trim().min(1, 'Title wajib diisi.').max(100, 'Maksimal 100 karakter.'),
  description: z.string().trim().max(500, 'Maksimal 500 karakter.').optional(),
  tags: z.array(z.string().min(2).max(30)).max(10, 'Maksimal 10 tag.').optional(),
  albumId: z.string().cuid().nullable().optional(),
})

export type UpdatePhotoInput = z.infer<typeof updatePhotoSchema>
```

---

## 8. Tailwind & Styling

- Gunakan utility class, hindari custom CSS.
- Gunakan `cn()` helper (`src/lib/utils.ts`) untuk conditional class.
- Hindari arbitrary values (`w-[427px]`) kecuali butuh sekali.
- Konsisten spacing: 4, 8, 12, 16, 24, 32 (sesuai Tailwind default).
- Color: pakai semantic token (`bg-background`, `text-foreground`, `border-border`) dari shadcn theme — bukan raw color (`bg-zinc-900`).

```tsx
import { cn } from '@/lib/utils'

<button
  className={cn(
    'rounded-md px-4 py-2 font-medium transition-colors',
    'bg-primary text-primary-foreground hover:bg-primary/90',
    isLoading && 'opacity-50 cursor-not-allowed',
    className,
  )}
/>
```

---

## 9. shadcn/ui

- Install komponen via CLI: `npx shadcn@latest add button dialog input ...`
- Komponen di-install ke `src/components/ui/`.
- Custom komponen yang extend shadcn: tetap di `src/components/{domain}/`, bukan di `ui/`.
- Jangan modifikasi `ui/*.tsx` kecuali untuk pattern global (mis. font-family).

---

## 10. Error Handling

### Server Action
- Try/catch internal jika perlu, tapi prefer return `{ success: false, error }`.

### Route Handler
- Throw boleh, tangkap di higher level. Atau return `NextResponse.json` dengan status code.

### Client
- Toast untuk error UX-facing.
- Console.error untuk debugging dev.
- Sentry (opsional V1.5).

---

## 11. Logging

- `console.error(error)` untuk error.
- Jangan `console.log` di production code (hapus sebelum commit).
- Sertakan context: `console.error('[upload]', error)` agar searchable.

---

## 12. Komentar

- Komentar HANYA untuk **WHY non-obvious**, jangan WHAT.
- Hapus dead code, jangan komentari kode lama.
- TODO format: `// TODO(handle): description` (mis. `// TODO(aldi): handle HEIC upload`).

```ts
// BAD: redundant
// loop through photos
photos.forEach(...)

// GOOD: explain WHY
// Skip first photo karena cover sudah di-render terpisah
photos.slice(1).forEach(...)
```

---

## 13. Import Order

```ts
// 1. React / Next
import { useState } from 'react'
import { redirect } from 'next/navigation'
import Image from 'next/image'

// 2. Third-party
import { z } from 'zod'
import { motion } from 'framer-motion'

// 3. @/lib
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { cn } from '@/lib/utils'

// 4. @/components, @/server, @/types
import { PhotoCard } from '@/components/gallery/PhotoCard'

// 5. Relative
import { LocalHelper } from './local-helper'
```

ESLint plugin `eslint-plugin-import` enforce ini via `import/order`.

---

## 14. Testing (V1: minimal manual)

- Test framework: Vitest + React Testing Library (V1.5+).
- Untuk V1, andalkan `npm run typecheck` + manual smoke test.
- E2E (Playwright) di V2.

---

## 15. Git & Commit

- Branch: `feature/<short-name>`, `fix/<short>`, `chore/<short>`.
- Commit: Conventional Commits (`feat: ...`, `fix: ...`, `chore: ...`, `refactor: ...`, `docs: ...`).
- PR template: deskripsi, screenshot (jika UI), checklist (typecheck, lint, manual test).
- Squash merge ke `main`.

---

## 16. Contoh Kode: GOOD vs BAD

### Database access dari Client Component
```tsx
// BAD
'use client'
import { db } from '@/lib/db' // ❌ build error

// GOOD: fetch via Server Action atau API route
'use client'
import { getPhotos } from '@/server/actions/photos' // ❌ Server Action OK, tapi prefer fetch
// atau:
async function loadMore() {
  const res = await fetch('/api/photos?cursor=' + cursor)
  // ...
}
```

### Owner check
```ts
// BAD: tidak cek owner
export async function deletePhoto(id: string) {
  await db.photo.delete({ where: { id } }) // ❌ siapapun bisa hapus foto siapapun
}

// GOOD
export async function deletePhoto(id: string) {
  const session = await auth()
  if (!session?.user?.id) throw new Error('Unauthorized')
  const photo = await db.photo.findUnique({ where: { id }, select: { userId: true } })
  if (!photo || photo.userId !== session.user.id) throw new Error('Forbidden')
  await db.photo.delete({ where: { id } })
}
```

### Image rendering
```tsx
// BAD
<img src={photo.imageUrl} alt={photo.title} />

// GOOD
<Image
  src={photo.imageUrl}
  alt={photo.title}
  width={photo.width}
  height={photo.height}
  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
  placeholder="blur"
  blurDataURL={photo.blurDataURL}
/>
```

### Type props
```tsx
// BAD
function PhotoCard(props: any) { ... }

// GOOD
type PhotoCardProps = {
  photo: Photo
  priority?: boolean
}
function PhotoCard({ photo, priority = false }: PhotoCardProps) { ... }
```

### Conditional class
```tsx
// BAD
<div className={`btn ${isActive ? 'btn-active' : ''} ${isDisabled ? 'btn-disabled' : ''}`} />

// GOOD
<div className={cn('btn', isActive && 'btn-active', isDisabled && 'btn-disabled')} />
```
