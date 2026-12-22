/**
 * Turns a saved tour (GET /agency/tours/{id}) into the tour form's values and options,
 * so the edit screen opens with every field filled in.
 *
 * @example
 * ```ts
 * const values = toTourFormValues(tour);
 * ```
 */

import type {
  CreateTourPayload,
  MetaOption,
  TourDetails,
  TourDuplicate,
  TourFormValues,
  TourStatus,
  UpdateTourPayload,
} from '@/constants/types';

/**
 * Whether the agency can still change the tour: everything on a draft, some fields on a published
 * tour (see its `editRules`). Ongoing and completed tours are read-only.
 */
export const canEditTour = (status: TourStatus) => status === 'draft' || status === 'published';

/** `categories` plus the tour's own category when it's no longer active */
export const withCategory = (categories: MetaOption[], category?: MetaOption) =>
  !category || categories.some(({ id }) => id === category.id)
    ? categories
    : [...categories, category];

/** One entry per line, the way the Inclusions and Exclusions boxes hold them */
const toLines = (items: string[] | null) => (items ?? []).join('\n');

/** The non-blank lines of an Inclusions or Exclusions box */
export const fromLines = (text: string) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

/** The form values of a saved tour */
export const toTourFormValues = (tour: TourDetails): TourFormValues => ({
  title: tour.title,
  destination: tour.destination,
  categoryId: String(tour.categoryId),
  description: tour.description ?? '',
  coverImage: tour.coverImageUrl ? { url: tour.coverImageUrl } : null,
  gallery: (tour.gallery ?? [])
    .filter(({ kind }) => kind !== 'cover')
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map(({ id, url }) => ({ id, url })),
  durationDays: tour.durationDays,
  departureDate: tour.departureDate,
  returnDate: tour.returnDate,
  price: tour.price,
  capacity: tour.capacity,
  guide: tour.guide ?? '',
  itinerary: [...(tour.itinerary ?? [])]
    .sort((a, b) => a.day - b.day)
    .map(({ title, location, description }) => ({ title, location, description })),
  inclusions: toLines(tour.inclusions),
  exclusions: toLines(tour.exclusions),
  cancellationPolicy: tour.cancellation ?? '',
});

/**
 * The form values of a duplicate (GET /agency/tours/{id}/duplicate). Its dates are null, so the
 * date fields start empty and the agency picks a new departure. The source photos come in as
 * saved images with their ids: see `copiedPhotoIds`.
 */
export const toDuplicateFormValues = (duplicate: TourDuplicate): TourFormValues => ({
  title: duplicate.title,
  destination: duplicate.destination,
  categoryId: String(duplicate.categoryId),
  description: duplicate.description ?? '',
  coverImage: duplicate.coverImage && {
    id: duplicate.coverImage.id,
    url: duplicate.coverImage.url,
  },
  // The cover comes as `coverImage`; a cover in the list would show twice
  gallery: (duplicate.gallery ?? [])
    .filter(({ kind }) => kind !== 'cover')
    .map(({ id, url }) => ({ id, url })),
  durationDays: duplicate.durationDays,
  departureDate: duplicate.departureDate ?? '',
  returnDate: duplicate.returnDate ?? '',
  price: duplicate.price,
  capacity: duplicate.capacity,
  guide: duplicate.guide ?? '',
  itinerary: duplicate.itinerary?.length
    ? [...duplicate.itinerary]
        .sort((a, b) => a.day - b.day)
        .map(({ title, location, description }) => ({
          title: title ?? '',
          location: location ?? '',
          description: description ?? '',
        }))
    : // One empty day to fill in, like the create screen
      [{ title: '', location: '', description: '' }],
  inclusions: toLines(duplicate.inclusions ?? null),
  exclusions: toLines(duplicate.exclusions ?? null),
  cancellationPolicy: duplicate.cancellation ?? '',
});

/**
 * Ids of the source tour's photos still in a duplicate's form, sent as `copyMediaIds` so the API
 * copies only those. Newly picked photos are Files without an id; they're uploaded once the tour
 * exists, like on the create screen.
 */
export const copiedPhotoIds = ({
  coverImage,
  gallery,
}: Pick<TourFormValues, 'coverImage' | 'gallery'>): number[] =>
  [coverImage, ...gallery].flatMap((image) =>
    image && !(image instanceof File) && image.id !== undefined ? [image.id] : [],
  );

/**
 * The POST /agency/tours/create-tour body for valid form values. Itinerary days are numbered from 1 in the order they appear. Photos aren't part of it:
 * they're uploaded once the tour exists (see `toPhotoChanges` and `saveTourPhotos`).
 */
export const toTourPayload = (values: TourFormValues, status: TourStatus): CreateTourPayload => ({
  title: values.title,
  destination: values.destination,
  categoryId: Number(values.categoryId),
  description: values.description || undefined,
  durationDays: values.durationDays,
  departureDate: values.departureDate,
  returnDate: values.returnDate,
  price: values.price,
  capacity: values.capacity,
  guide: values.guide,
  inclusions: fromLines(values.inclusions),
  exclusions: fromLines(values.exclusions),
  cancellation: values.cancellationPolicy || undefined,
  status,
  itinerary: values.itinerary.map((day, index) => ({ ...day, day: index + 1 })),
});

/** What has to happen to a tour's photos for them to match the form */
export type PhotoChanges = {
  /** A newly picked cover; uploading it replaces the saved one */
  cover: File | null;
  /** Newly picked gallery photos, in the order they appear */
  gallery: File[];
  /** `TourPhoto.id`s of saved photos the user removed */
  removed: number[];
};

/**
 * The photo uploads and deletions that bring `tour`'s saved photos (none for a new tour) in line
 * with the form's `coverImage` and `gallery`. Saved photos still in the form are left as they are.
 *
 * A removed cover is only deleted when the API listed it among the tour's photos: it usually
 * sends the cover as `coverImageUrl` alone, without the id needed to delete it.
 */
export const toPhotoChanges = (
  { coverImage, gallery }: Pick<TourFormValues, 'coverImage' | 'gallery'>,
  tour?: TourDetails,
): PhotoChanges => {
  const kept = new Set(gallery.flatMap((image) => (image instanceof File ? [] : (image.id ?? []))));
  const saved = tour?.gallery ?? [];

  const removed = saved
    .filter(({ id, kind }) => (kind === 'cover' ? coverImage === null : !kept.has(id)))
    .map(({ id }) => id);

  return {
    cover: coverImage instanceof File ? coverImage : null,
    gallery: gallery.filter((image): image is File => image instanceof File),
    removed,
  };
};

export const hasPhotoChanges = ({ cover, gallery, removed }: PhotoChanges) =>
  cover !== null || gallery.length > 0 || removed.length > 0;

/**
 * The PATCH /agency/tours/{id} body for valid form values: only the fields that differ from the saved
 * tour, so an untouched form gives `{}`. The saved tour goes through the same conversion first,
 * so differences in how the API stores a value (e.g. day order) don't count
 * as changes. A cleared optional text field is sent as '' so the API clears it too.
 */
export const toTourUpdatePayload = (
  values: TourFormValues,
  tour: TourDetails,
): UpdateTourPayload => {
  const saved = toTourPayload(toTourFormValues(tour), tour.status);
  return Object.fromEntries(
    Object.entries(toTourPayload(values, tour.status))
      .filter(
        ([key, value]) =>
          JSON.stringify(value) !== JSON.stringify(saved[key as keyof CreateTourPayload]),
      )
      .map(([key, value]) => [key, value ?? '']),
  );
};
