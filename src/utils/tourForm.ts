/**
 * Turns a saved tour (GET /agency/tours/{id}) into the tour form's values and options,
 * so the edit screen opens with every field filled in.
 *
 * @example
 * ```ts
 * const guides = withGuide(TOUR_GUIDES, tour.guide);
 * const values = toTourFormValues(tour, guides);
 * ```
 */

import type { DropdownOption } from '@/components/Dropdown/Dropdown';
import type {
  CreateTourPayload,
  MetaOption,
  TourDetails,
  TourFormValues,
  TourStatus,
  UpdateTourPayload,
} from '@/constants/types';

const matchesGuide = (guide: string) => (option: DropdownOption<string>) =>
  option.value === guide || option.label === guide;

/** `guides` plus the tour's own guide when the list doesn't have it, so the field never shows blank */
export const withGuide = (guides: DropdownOption<string>[], guide?: string) =>
  !guide || guides.some(matchesGuide(guide)) ? guides : [...guides, { value: guide, label: guide }];

/** `categories` plus the tour's own category when it's no longer active */
export const withCategory = (categories: MetaOption[], category?: MetaOption) =>
  !category || categories.some(({ id }) => id === category.id)
    ? categories
    : [...categories, category];

/** One entry per line, the way the Inclusions and Exclusions boxes hold them */
const toLines = (items: string[] | null) => (items ?? []).join('\n');

/** The non-blank lines of an Inclusions or Exclusions box */
const fromLines = (text: string) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

/**
 * The form values of a saved tour. `guides` should already include the tour's guide
 * (see `withGuide`); the API may send either its value or its label.
 */
export const toTourFormValues = (
  tour: TourDetails,
  guides: DropdownOption<string>[],
): TourFormValues => ({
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
  guide: guides.find(matchesGuide(tour.guide))?.value ?? '',
  itinerary: [...(tour.itinerary ?? [])]
    .sort((a, b) => a.day - b.day)
    .map(({ title, location, description }) => ({ title, location, description })),
  inclusions: toLines(tour.inclusions),
  exclusions: toLines(tour.exclusions),
  cancellationPolicy: tour.cancellation ?? '',
});

/**
 * The POST /agency/tours/create-tour body for valid form values. The guide is sent by its display name,
 * and itinerary days are numbered from 1 in the order they appear. Photos aren't part of it:
 * they're uploaded once the tour exists (see `toPhotoChanges` and `saveTourPhotos`).
 */
export const toTourPayload = (
  values: TourFormValues,
  status: TourStatus,
  guides: DropdownOption<string>[],
): CreateTourPayload => ({
  title: values.title,
  destination: values.destination,
  categoryId: Number(values.categoryId),
  description: values.description || undefined,
  durationDays: values.durationDays,
  departureDate: values.departureDate,
  returnDate: values.returnDate,
  price: values.price,
  capacity: values.capacity,
  guide: guides.find(matchesGuide(values.guide))?.label ?? values.guide,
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
 * so differences in how the API stores a value (guide by value or label, day order) don't count
 * as changes. A cleared optional text field is sent as '' so the API clears it too.
 */
export const toTourUpdatePayload = (
  values: TourFormValues,
  tour: TourDetails,
  guides: DropdownOption<string>[],
): UpdateTourPayload => {
  const saved = toTourPayload(toTourFormValues(tour, guides), tour.status, guides);
  return Object.fromEntries(
    Object.entries(toTourPayload(values, tour.status, guides))
      .filter(
        ([key, value]) =>
          JSON.stringify(value) !== JSON.stringify(saved[key as keyof CreateTourPayload]),
      )
      .map(([key, value]) => [key, value ?? '']),
  );
};
