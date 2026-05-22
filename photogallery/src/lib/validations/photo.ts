import { z } from 'zod';

export const photoMetadataSchema = z.object({
  title: z
    .string()
    .min(1, 'Judul wajib diisi')
    .max(100, 'Judul maksimal 100 karakter'),
  description: z
    .string()
    .max(500, 'Deskripsi maksimal 500 karakter')
    .optional()
    .or(z.literal('')),
  tags: z
    .array(z.string().min(2).max(30))
    .max(10, 'Maksimal 10 tag per foto')
    .optional()
    .default([]),
  albumId: z.string().optional().nullable(),
});

export type PhotoMetadataInput = z.infer<typeof photoMetadataSchema>;
