/**
 * Brings a saved tour's photos in line with the tour form, once the tour itself is saved, through
 * the `deleteTourPhotoAction` and `uploadTourPhotoAction` server actions. Shared by the create and
 * edit tour forms.
 *
 * - Removed photos are deleted first, so the gallery has room for the new ones.
 * - Then the cover, then the gallery photos in the order they have in the form, since the API adds
 *   each gallery photo after the last.
 * - One photo per request, so each stays under the Server Action body limit. Next.js runs a
 *   client's Server Actions one at a time anyway, so sending them in sequence costs nothing.
 * - A failed photo doesn't stop the others.
 *
 * Resolves with the errors of the photos that failed, each message once.
 *
 * @example
 * ```ts
 * const errors = await saveTourPhotos(tour.id, toPhotoChanges(values, tour));
 * ```
 */

import { deleteTourPhotoAction, uploadTourPhotoAction } from '@/actions/tours';
import { COVER_GALLERY } from '@/constants/strings';
import type { ActionResult, TourPhoto } from '@/constants/types';
import type { PhotoChanges } from '@/utils/tourForm';

const upload = (tourId: number, file: File, kind: TourPhoto['kind']) => {
  const data = new FormData();
  data.append('file', file);
  data.append('kind', kind);
  return uploadTourPhotoAction(tourId, data);
};

export async function saveTourPhotos(
  tourId: number,
  { cover, gallery, removed }: PhotoChanges,
): Promise<string[]> {
  const steps: (() => Promise<ActionResult>)[] = [
    ...removed.map((photoId) => () => deleteTourPhotoAction(tourId, photoId)),
    ...(cover ? [() => upload(tourId, cover, 'cover')] : []),
    ...gallery.map((file) => () => upload(tourId, file, 'gallery')),
  ];

  const errors = new Set<string>();
  for (const step of steps) {
    // The call itself rejects when the request fails, e.g. offline
    const result = await step().catch(
      (): ActionResult => ({ success: false, errors: [COVER_GALLERY.UPLOAD_FAILED] }),
    );
    if (!result.success) result.errors.forEach((message) => errors.add(message));
  }
  return [...errors];
}
