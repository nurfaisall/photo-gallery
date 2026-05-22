# API Contracts — PhotoGallery

Semua endpoint berbasis JSON (kecuali `/api/upload` multipart). Base URL dev: `http://localhost:3000`. Base URL prod: `https://photogallery.app`.

## Konvensi Response

### Sukses
```json
{
  "success": true,
  "data": { ... }
}
```

### Error
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Title wajib diisi.",
    "fields": { "title": "Min 1 karakter." }
  }
}
```

### Status Codes
| Code | Penggunaan |
|------|------------|
| 200 | OK (read sukses) |
| 201 | Created (POST sukses) |
| 204 | No Content (DELETE sukses) |
| 400 | Bad Request (validasi gagal) |
| 401 | Unauthorized (belum login) |
| 403 | Forbidden (bukan owner) |
| 404 | Not Found |
| 409 | Conflict (duplikat unique) |
| 413 | Payload Too Large (file > 10 MB) |
| 415 | Unsupported Media Type (MIME invalid) |
| 429 | Too Many Requests (rate limit) |
| 500 | Internal Server Error |
| 507 | Insufficient Storage (Supabase penuh) |

### Error Codes
- `VALIDATION_ERROR`
- `UNAUTHORIZED`
- `FORBIDDEN`
- `NOT_FOUND`
- `CONFLICT`
- `PAYLOAD_TOO_LARGE`
- `UNSUPPORTED_MEDIA_TYPE`
- `RATE_LIMITED`
- `INTERNAL_ERROR`

---

## Authentication

### POST `/api/auth/[...nextauth]`
Auth.js handler — meliputi `signin`, `callback`, `signout`, `session`, `csrf`.

**Endpoint relevan**:
- `POST /api/auth/signin/credentials` — login email+password
- `GET /api/auth/signin/google` — redirect ke Google OAuth
- `GET /api/auth/callback/google` — callback OAuth
- `POST /api/auth/signout` — logout
- `GET /api/auth/session` — get current session

### Contoh: `GET /api/auth/session`
**Response 200**:
```json
{
  "user": {
    "id": "clxn1234",
    "email": "aldi@example.com",
    "name": "Aldi Saputra",
    "username": "aldi",
    "image": "https://lh3.googleusercontent.com/..."
  },
  "expires": "2026-06-15T12:00:00.000Z"
}
```

**Response 200 (belum login)**:
```json
{}
```

---

## Photos

### GET `/api/photos`
List foto publik dengan cursor pagination. Tidak butuh auth.

**Query params**:
- `cursor` (string, optional) — base64 encoded `{createdAt}_{id}`
- `limit` (number, default 30, max 50)
- `tag` (string, optional) — filter by tag slug
- `q` (string, optional) — keyword search di title/description
- `userId` (string, optional) — filter foto user tertentu

**Request**:
```
GET /api/photos?limit=30&tag=sunset
```

**Response 200**:
```json
{
  "success": true,
  "data": {
    "photos": [
      {
        "id": "clxn5001",
        "title": "Pantai Kuta saat Sunset",
        "description": "Difoto dari ujung utara pantai jam 18:23.",
        "imageUrl": "https://abc.supabase.co/storage/v1/object/public/photos/clxn1234/abc456.jpg",
        "width": 2048,
        "height": 1365,
        "createdAt": "2026-05-10T11:20:33.000Z",
        "user": {
          "id": "clxn1234",
          "username": "aldi",
          "name": "Aldi Saputra",
          "image": "https://..."
        },
        "tags": [
          { "id": "tg1", "name": "Sunset", "slug": "sunset" },
          { "id": "tg2", "name": "Beach", "slug": "beach" }
        ],
        "album": null
      }
    ],
    "nextCursor": "MjAyNi0wNS0xMFQxMToyMDozMy4wMDBaX2NseG41MDAx"
  }
}
```

**Response 400** (limit invalid):
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "limit harus antara 1 dan 50.",
    "fields": { "limit": "Out of range." }
  }
}
```

---

### GET `/api/photos/[id]`
Detail satu foto. Public.

**Request**:
```
GET /api/photos/clxn5001
```

**Response 200**:
```json
{
  "success": true,
  "data": {
    "id": "clxn5001",
    "title": "Pantai Kuta saat Sunset",
    "description": "Difoto dari ujung utara pantai jam 18:23.",
    "imageUrl": "https://abc.supabase.co/storage/v1/object/public/photos/clxn1234/abc456.jpg",
    "width": 2048,
    "height": 1365,
    "fileSize": 1432155,
    "mimeType": "image/jpeg",
    "createdAt": "2026-05-10T11:20:33.000Z",
    "updatedAt": "2026-05-10T11:20:33.000Z",
    "user": {
      "id": "clxn1234",
      "username": "aldi",
      "name": "Aldi Saputra",
      "image": "https://...",
      "bio": "Hobby fotografer street & landscape"
    },
    "tags": [
      { "id": "tg1", "name": "Sunset", "slug": "sunset" }
    ],
    "album": {
      "id": "alb1",
      "title": "Bali Trip 2026"
    }
  }
}
```

**Response 404**:
```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Foto tidak ditemukan."
  }
}
```

---

### POST `/api/upload`
Upload foto. Multipart. Auth required.

**Headers**:
```
Cookie: __Secure-authjs.session-token=...
Content-Type: multipart/form-data; boundary=...
```

**Body (form-data)**:
- `file` (File, required) — single file per request (untuk progress tracking)
- `title` (string, optional) — bisa di-set saat upload atau later via PATCH

**Constraint**:
- MIME: `image/jpeg`, `image/png`, `image/webp`
- Max size: 10 MB

**Response 201**:
```json
{
  "success": true,
  "data": {
    "id": "clxn5050",
    "imageUrl": "https://abc.supabase.co/storage/v1/object/public/photos/clxn1234/xyz789.jpg",
    "width": 2048,
    "height": 1365,
    "fileSize": 1432155
  }
}
```

**Response 401**:
```json
{
  "success": false,
  "error": { "code": "UNAUTHORIZED", "message": "Login dulu." }
}
```

**Response 413**:
```json
{
  "success": false,
  "error": { "code": "PAYLOAD_TOO_LARGE", "message": "File maksimum 10 MB." }
}
```

**Response 415**:
```json
{
  "success": false,
  "error": { "code": "UNSUPPORTED_MEDIA_TYPE", "message": "Hanya JPG, PNG, atau WebP yang diizinkan." }
}
```

---

### PATCH `/api/photos/[id]`
Update metadata foto. Auth + owner required.

**Request body**:
```json
{
  "title": "Sunset Bali",
  "description": "Update deskripsi.",
  "tags": ["sunset", "bali", "landscape"],
  "albumId": "alb1"
}
```

**Validation**:
- `title`: 1-100 char, required
- `description`: 0-500 char, optional
- `tags`: array of string, max 10, tiap 2-30 char
- `albumId`: cuid valid milik user, atau `null`

**Response 200**:
```json
{
  "success": true,
  "data": {
    "id": "clxn5001",
    "title": "Sunset Bali",
    "description": "Update deskripsi.",
    "tags": [
      { "id": "tg1", "name": "Sunset", "slug": "sunset" },
      { "id": "tg2", "name": "Bali", "slug": "bali" },
      { "id": "tg3", "name": "Landscape", "slug": "landscape" }
    ],
    "albumId": "alb1",
    "updatedAt": "2026-05-16T10:00:00.000Z"
  }
}
```

**Response 403**:
```json
{
  "success": false,
  "error": { "code": "FORBIDDEN", "message": "Bukan foto Anda." }
}
```

---

### DELETE `/api/photos/[id]`
Hapus foto (DB + storage). Auth + owner.

**Response 204**: (no body)

**Response 403**:
```json
{
  "success": false,
  "error": { "code": "FORBIDDEN", "message": "Bukan foto Anda." }
}
```

---

## Users

### GET `/api/users/[username]`
Detail user publik.

**Request**:
```
GET /api/users/aldi
```

**Response 200**:
```json
{
  "success": true,
  "data": {
    "id": "clxn1234",
    "username": "aldi",
    "name": "Aldi Saputra",
    "image": "https://...",
    "bio": "Hobby fotografer street & landscape",
    "createdAt": "2026-01-15T08:00:00.000Z",
    "stats": {
      "photosCount": 47,
      "albumsCount": 5
    }
  }
}
```

**Response 404**:
```json
{
  "success": false,
  "error": { "code": "NOT_FOUND", "message": "User tidak ditemukan." }
}
```

---

### PATCH `/api/users/me`
Update profil sendiri. Auth required.

**Request body**:
```json
{
  "name": "Aldi S.",
  "username": "aldi-photo",
  "bio": "Street photographer based in Jakarta.",
  "image": "https://..."
}
```

**Validation**:
- `username`: regex `^[a-z0-9_-]{3,20}$`, unik, exclude reserved words
- `bio`: max 200 char
- `image`: URL valid (di-set lewat upload terpisah)

**Response 200**:
```json
{
  "success": true,
  "data": {
    "id": "clxn1234",
    "username": "aldi-photo",
    "name": "Aldi S.",
    "bio": "Street photographer based in Jakarta.",
    "image": "https://..."
  }
}
```

**Response 409**:
```json
{
  "success": false,
  "error": { "code": "CONFLICT", "message": "Username sudah dipakai." }
}
```

---

## Albums

### GET `/api/albums`
List album. Public.

**Query params**:
- `userId` (string, optional)
- `limit` (default 24)
- `cursor` (string, optional)

**Response 200**:
```json
{
  "success": true,
  "data": {
    "albums": [
      {
        "id": "alb1",
        "title": "Bali Trip 2026",
        "description": "5 hari menjelajah Bali.",
        "coverPhoto": {
          "id": "clxn5001",
          "imageUrl": "https://..."
        },
        "photosCount": 23,
        "user": {
          "username": "aldi",
          "name": "Aldi Saputra"
        },
        "createdAt": "2026-05-10T08:00:00.000Z"
      }
    ],
    "nextCursor": null
  }
}
```

---

### POST `/api/albums`
Buat album baru. Auth required.

**Request body**:
```json
{
  "title": "Street Jakarta",
  "description": "Koleksi street photography Jakarta."
}
```

**Validation**:
- `title`: 3-80 char, required
- `description`: 0-300 char, optional

**Response 201**:
```json
{
  "success": true,
  "data": {
    "id": "alb2",
    "title": "Street Jakarta",
    "description": "Koleksi street photography Jakarta.",
    "userId": "clxn1234",
    "coverPhotoId": null,
    "createdAt": "2026-05-16T10:00:00.000Z"
  }
}
```

---

### GET `/api/albums/[id]`
Detail album + foto. Public.

**Query params**:
- `cursor`, `limit` untuk pagination foto

**Response 200**:
```json
{
  "success": true,
  "data": {
    "album": {
      "id": "alb1",
      "title": "Bali Trip 2026",
      "description": "5 hari menjelajah Bali.",
      "coverPhotoId": "clxn5001",
      "createdAt": "2026-05-10T08:00:00.000Z",
      "user": {
        "username": "aldi",
        "name": "Aldi Saputra",
        "image": "https://..."
      }
    },
    "photos": [
      {
        "id": "clxn5001",
        "title": "Pantai Kuta saat Sunset",
        "imageUrl": "https://...",
        "width": 2048,
        "height": 1365
      }
    ],
    "nextCursor": null
  }
}
```

---

### PATCH `/api/albums/[id]`
Update album. Auth + owner.

**Request body**:
```json
{
  "title": "Bali Trip 2026 (Updated)",
  "description": "Update deskripsi.",
  "coverPhotoId": "clxn5002"
}
```

**Response 200**: Album object updated.

---

### DELETE `/api/albums/[id]`
Hapus album. Foto tidak terhapus, hanya `albumId` di-set null.

**Response 204**: (no body)

---

## Search

### GET `/api/search`
Search foto, user, tag.

**Query params**:
- `q` (string, required, min 2 char)
- `type` (string, optional: `photos` | `users` | `tags` | `all`, default `all`)
- `limit` (default 10 per type)

**Request**:
```
GET /api/search?q=sunset&type=all
```

**Response 200**:
```json
{
  "success": true,
  "data": {
    "photos": [
      {
        "id": "clxn5001",
        "title": "Pantai Kuta saat Sunset",
        "imageUrl": "https://...",
        "user": { "username": "aldi" }
      }
    ],
    "users": [
      {
        "id": "clxn9999",
        "username": "sunset_lover",
        "name": "Sunset Lover",
        "image": "https://..."
      }
    ],
    "tags": [
      { "id": "tg1", "name": "Sunset", "slug": "sunset", "photosCount": 142 }
    ]
  }
}
```

**Response 400**:
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Query minimal 2 karakter."
  }
}
```

---

## Health

### GET `/api/health`
Health check (untuk uptime monitoring).

**Response 200**:
```json
{
  "status": "ok",
  "db": "connected",
  "timestamp": "2026-05-16T10:00:00.000Z"
}
```

**Response 503**:
```json
{
  "status": "error",
  "db": "disconnected"
}
```

---

## Rate Limiting (V1.5+)

Header response:
```
X-RateLimit-Limit: 10
X-RateLimit-Remaining: 7
X-RateLimit-Reset: 1716000000
```

**Response 429**:
```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMITED",
    "message": "Terlalu banyak request. Coba lagi dalam 1 menit."
  }
}
```

Limit default V1.5:
- `POST /api/upload`: 20/menit per user
- `POST /api/auth/signin`: 5/menit per IP
- `GET /api/search`: 60/menit per IP
