import { MOCK_TOUR_DETAILS } from '@/components/TourForm/TourForm.mocks';
import type { TourFormValues } from '@/constants/types';
import {
  hasPhotoChanges,
  toPhotoChanges,
  toTourFormValues,
  toTourPayload,
  toTourUpdatePayload,
  withCategory,
} from './tourForm';

describe('toTourFormValues', () => {
  it('fills every field of the form from the saved tour', () => {
    const [first, second] = MOCK_TOUR_DETAILS.gallery;
    expect(toTourFormValues(MOCK_TOUR_DETAILS)).toEqual({
      title: 'Coorg Weekend Escape',
      destination: 'Coorg, Karnataka',
      categoryId: '1',
      description: MOCK_TOUR_DETAILS.description,
      coverImage: { url: MOCK_TOUR_DETAILS.coverImageUrl },
      // In sortOrder
      gallery: [
        { id: second.id, url: second.url },
        { id: first.id, url: first.url },
      ],
      durationDays: 3,
      departureDate: '2026-11-14',
      returnDate: '2026-11-16',
      price: 12500,
      capacity: 16,
      guide: 'Arjun Mehta',
      // In day order, without the API's ids
      itinerary: [
        {
          title: 'Arrival & coffee estate',
          location: 'Madikeri',
          description: 'Check-in, estate walk, evening campfire.',
        },
        {
          title: 'Abbey Falls & Raja’s Seat',
          location: 'Coorg',
          description: 'Falls and sunset point.',
        },
      ],
      inclusions: 'Stay\nBreakfast',
      exclusions: 'Flights',
      cancellationPolicy: MOCK_TOUR_DETAILS.cancellation,
    });
  });

  it('copes with a tour that has no cover, photos or optional text', () => {
    const values = toTourFormValues({
      ...MOCK_TOUR_DETAILS,
      coverImageUrl: null,
      gallery: [],
      // The API may send null for empty fields
      description: null as unknown as string,
      inclusions: null as unknown as string[],
    });
    expect(values).toMatchObject({
      coverImage: null,
      gallery: [],
      description: '',
      inclusions: '',
    });
  });
});

describe('withCategory', () => {
  const nature = { id: 1, value: 'Nature', label: 'Nature' };

  it('keeps the list when the category is active', () => {
    const categories = [nature];
    expect(withCategory(categories, nature)).toBe(categories);
  });

  it('adds a category that is no longer active', () => {
    expect(withCategory([], nature)).toEqual([nature]);
  });
});

describe('toTourPayload', () => {
  const values: TourFormValues = {
    title: 'Goa beach escape',
    destination: 'Goa',
    categoryId: '6',
    description: '',
    coverImage: null,
    gallery: [],
    durationDays: 3,
    departureDate: '2026-11-20',
    returnDate: '2026-11-22',
    price: 15000,
    capacity: 12,
    guide: 'Arjun Mehta',
    itinerary: [
      { title: 'Arrival', location: 'Panaji', description: 'Check in' },
      { title: 'Beaches', location: 'Calangute', description: 'Sun and sand' },
    ],
    inclusions: 'Breakfast\n\n  Stay  \n',
    exclusions: '',
    cancellationPolicy: '',
  };

  it('builds the create tour body with the given status', () => {
    expect(toTourPayload(values, 'published')).toEqual({
      title: 'Goa beach escape',
      destination: 'Goa',
      categoryId: 6,
      description: undefined,
      durationDays: 3,
      departureDate: '2026-11-20',
      returnDate: '2026-11-22',
      price: 15000,
      capacity: 12,
      guide: 'Arjun Mehta',
      // One per non-blank line
      inclusions: ['Breakfast', 'Stay'],
      exclusions: [],
      cancellation: undefined,
      status: 'published',
      // Numbered from 1
      itinerary: [
        { day: 1, title: 'Arrival', location: 'Panaji', description: 'Check in' },
        { day: 2, title: 'Beaches', location: 'Calangute', description: 'Sun and sand' },
      ],
    });
  });

  it('keeps filled optional text and the draft status', () => {
    const payload = toTourPayload(
      { ...values, description: 'Sea and sand', cancellationPolicy: 'No refunds' },
      'draft',
    );
    expect(payload).toMatchObject({
      description: 'Sea and sand',
      cancellation: 'No refunds',
      status: 'draft',
    });
  });
});

describe('toTourUpdatePayload', () => {
  const tour = MOCK_TOUR_DETAILS;
  const saved = toTourFormValues(tour);

  it('is empty when nothing changed', () => {
    expect(toTourUpdatePayload(saved, tour)).toEqual({});
  });

  it('has only the changed fields', () => {
    expect(
      toTourUpdatePayload({ ...saved, title: 'Coorg Escape Updated', price: 13000 }, tour),
    ).toEqual({ title: 'Coorg Escape Updated', price: 13000 });
  });

  it('sends the whole itinerary when any day changes', () => {
    const itinerary = [saved.itinerary[1], saved.itinerary[0]];
    expect(toTourUpdatePayload({ ...saved, itinerary }, tour)).toEqual({
      itinerary: [
        { day: 1, ...saved.itinerary[1] },
        { day: 2, ...saved.itinerary[0] },
      ],
    });
  });

  it('clears emptied optional text and lists', () => {
    expect(
      toTourUpdatePayload(
        { ...saved, description: '', cancellationPolicy: '', inclusions: '' },
        tour,
      ),
    ).toEqual({ description: '', cancellation: '', inclusions: [] });
  });

  it('ignores the photos, which aren’t part of the body', () => {
    expect(toTourUpdatePayload({ ...saved, gallery: [], coverImage: null }, tour)).toEqual({});
  });
});

describe('toPhotoChanges', () => {
  const file = (name: string) => new File(['x'], name, { type: 'image/jpeg' });
  const [first, second] = MOCK_TOUR_DETAILS.gallery;
  const saved = toTourFormValues(MOCK_TOUR_DETAILS);

  it('has nothing to do for an untouched form', () => {
    const changes = toPhotoChanges(saved, MOCK_TOUR_DETAILS);
    expect(changes).toEqual({ cover: null, gallery: [], removed: [] });
    expect(hasPhotoChanges(changes)).toBe(false);
  });

  it('uploads new photos in form order and removes the ones taken out', () => {
    const cover = file('cover.jpg');
    const a = file('a.jpg');
    const b = file('b.jpg');
    const changes = toPhotoChanges(
      { coverImage: cover, gallery: [a, { id: first.id, url: first.url }, b] },
      MOCK_TOUR_DETAILS,
    );
    expect(changes).toEqual({ cover, gallery: [a, b], removed: [second.id] });
    expect(hasPhotoChanges(changes)).toBe(true);
  });

  it('uploads everything for a new tour', () => {
    const cover = file('cover.jpg');
    const a = file('a.jpg');
    expect(toPhotoChanges({ coverImage: cover, gallery: [a] })).toEqual({
      cover,
      gallery: [a],
      removed: [],
    });
  });

  it('deletes a removed cover only when the API listed it with an id', () => {
    const coverPhoto = { ...first, id: 99, kind: 'cover' as const };
    const withCover = { ...MOCK_TOUR_DETAILS, gallery: [...MOCK_TOUR_DETAILS.gallery, coverPhoto] };
    const values = { coverImage: null, gallery: saved.gallery };

    expect(toPhotoChanges(values, withCover).removed).toEqual([99]);
    // Kept cover: left alone
    expect(toPhotoChanges(saved, withCover).removed).toEqual([]);
    // No id to delete it by
    expect(toPhotoChanges(values, MOCK_TOUR_DETAILS).removed).toEqual([]);
  });
});
