'use server';

/**
 * Server actions for the tours screens. Client components call these directly; they run on the
 * server, talk to the backend through src/server, and return an ActionResult instead of throwing.
 */

import { refresh } from 'next/cache';
import { ApiError } from '@/server/http';
import { tourService } from '@/server/tourService';
import { IMAGE_TYPES, MAX_IMAGE_BYTES } from '@/components/CoverGallery/CoverGallerySchema';
import { COVER_GALLERY, STRINGS, TOUR_FORM, TOURS } from '@/constants/strings';
import { ActionResult, CreateTourPayload, TourPhoto, UpdateTourPayload } from '@/constants/types';

// Largest tour id the API accepts
const MAX_TOUR_ID = 2147483647;

// Actions can be called with anything, so check the id before it reaches the URL
const isTourId = (id: number) => Number.isInteger(id) && id >= 1 && id <= MAX_TOUR_ID;

const PHOTO_KINDS: TourPhoto['kind'][] = ['cover', 'gallery'];

const fail = (err: unknown): { success: false; errors: string[] } => {
  if (err instanceof ApiError) {
    return { success: false, errors: err.messages };
  }
  // eslint-disable-next-line no-console -- unexpected errors are logged on the server only
  console.error(err);
  return { success: false, errors: [STRINGS.SOMETHING_WENT_WRONG] };
};

/**
 * Creates a tour as a draft or published, depending on `payload.status`. The API validates the
 * body, so anything it rejects comes back as `errors`. Returns the new tour's id.
 */
export async function createTourAction(
  payload: CreateTourPayload,
): Promise<ActionResult<{ id: number }>> {
  try {
    const tour = await tourService.createTour(payload);
    return { success: true, data: { id: tour.id } };
  } catch (err) {
    return fail(err);
  }
}

/**
 * Updates only the fields in `payload`; the rest keep their saved values. Anything the API
 * rejects comes back as `errors`.
 */
export async function updateTourAction(
  id: number,
  payload: UpdateTourPayload,
): Promise<ActionResult> {
  if (!isTourId(id)) {
    return { success: false, errors: [TOUR_FORM.UPDATE_FAILED] };
  }

  try {
    await tourService.updateTour(id, payload);
    return { success: true, data: undefined };
  } catch (err) {
    return fail(err);
  }
}

/**
 * Uploads one photo to a tour. `data` holds `file` and `kind` (`cover` or `gallery`). One photo
 * per call keeps each request under the Server Action body limit (see next.config.ts). The file
 * is checked again here, since an action can be called with anything.
 */
export async function uploadTourPhotoAction(id: number, data: FormData): Promise<ActionResult> {
  const file = data.get('file');
  const kind = data.get('kind') as TourPhoto['kind'];

  if (!isTourId(id) || !(file instanceof File) || !PHOTO_KINDS.includes(kind)) {
    return { success: false, errors: [COVER_GALLERY.UPLOAD_FAILED] };
  }
  if (!IMAGE_TYPES.includes(file.type)) {
    return { success: false, errors: [COVER_GALLERY.INVALID_TYPE] };
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return { success: false, errors: [COVER_GALLERY.TOO_LARGE] };
  }

  try {
    await tourService.uploadPhoto(id, file, kind);
    return { success: true, data: undefined };
  } catch (err) {
    return fail(err);
  }
}

/** Removes one of a tour's photos by its `TourPhoto.id` */
export async function deleteTourPhotoAction(id: number, photoId: number): Promise<ActionResult> {
  if (!isTourId(id) || !isTourId(photoId)) {
    return { success: false, errors: [COVER_GALLERY.DELETE_FAILED] };
  }

  try {
    await tourService.deletePhoto(id, photoId);
    return { success: true, data: undefined };
  } catch (err) {
    // Already gone, e.g. removed in another tab: nothing left to do
    if (err instanceof ApiError && err.status === 404) return { success: true, data: undefined };
    return fail(err);
  }
}

/**
 * Makes a draft live, then refreshes the current page in the same response, so the tours list
 * or the tour's details screen comes back with its new status.
 */
export async function publishTourAction(id: number): Promise<ActionResult> {
  if (!isTourId(id)) {
    return { success: false, errors: [TOURS.PUBLISH_FAILED] };
  }

  try {
    await tourService.publishTour(id);
    refresh();
    return { success: true, data: undefined };
  } catch (err) {
    return fail(err);
  }
}

/**
 * Deletes the tour with its itinerary and photos. The page isn't refreshed, since the details
 * screen would render a tour that's gone: it leaves for the tours list (loaded fresh) instead,
 * and the tours list reloads itself.
 * A tour that is already gone, e.g. deleted in another tab, counts as deleted.
 */
export async function deleteTourAction(id: number): Promise<ActionResult> {
  if (!isTourId(id)) {
    return { success: false, errors: [TOURS.DELETE_FAILED] };
  }

  try {
    await tourService.deleteTour(id);
    return { success: true, data: undefined };
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return { success: true, data: undefined };
    return fail(err);
  }
}
