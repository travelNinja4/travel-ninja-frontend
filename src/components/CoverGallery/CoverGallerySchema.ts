import { z } from 'zod';
import { COVER_GALLERY } from '@/constants/strings';

export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_GALLERY_PHOTOS = 10;

export const imageSchema = z
  .file()
  .mime(IMAGE_TYPES, COVER_GALLERY.INVALID_TYPE)
  .max(MAX_IMAGE_BYTES, COVER_GALLERY.TOO_LARGE);

// Already uploaded, so only new files need checking
const savedImageSchema = z.object({ id: z.number().optional(), url: z.string().min(1) });

const tourImageSchema = z.union([imageSchema, savedImageSchema]);

// A tour needs a cover and at least one gallery photo, whether it's created, saved as a draft or edited.
// The cover stays nullable in the type so the form can start empty and the cover can be removed.
export const coverGallerySchema = z.object({
  coverImage: tourImageSchema
    .nullable()
    .refine((image) => image !== null, COVER_GALLERY.COVER_REQUIRED),
  gallery: z
    .array(tourImageSchema)
    .min(1, COVER_GALLERY.GALLERY_REQUIRED)
    .max(MAX_GALLERY_PHOTOS, COVER_GALLERY.GALLERY_FULL),
});

/** Why `file` can't be used as a tour image, or undefined when it can */
export const imageError = (file: File) => imageSchema.safeParse(file).error?.issues[0]?.message;
