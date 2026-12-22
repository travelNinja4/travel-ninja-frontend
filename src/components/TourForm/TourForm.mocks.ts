import type { TourDetails, TourDuplicate } from '@/constants/types';
import { MOCK_TOURS } from '../TourCard/TourCard.mocks';

const photo = (id: number, sortOrder: number): TourDetails['gallery'][number] => ({
  id,
  kind: 'gallery',
  url: `https://picsum.photos/seed/photo-${id}/800/600`,
  storageKey: `tours/1/photo-${id}.jpg`,
  sortOrder,
  createdAt: '2026-10-01T09:00:00Z',
});

/** A saved tour shaped like the GET /agency/tours/{id} response, for stories and tests. */
export const MOCK_TOUR_DETAILS: TourDetails = {
  ...MOCK_TOURS[0],
  userId: 1,
  description:
    'Coffee plantations, misty hills, and riverside stays. A restorative weekend for couples and small groups.',
  inclusions: ['Stay', 'Breakfast'],
  exclusions: ['Flights'],
  cancellation: 'Full refund up to 7 days before departure.',
  // Out of order, as the form sorts them
  itinerary: [
    {
      id: 12,
      day: 2,
      title: 'Abbey Falls & Raja’s Seat',
      location: 'Coorg',
      description: 'Falls and sunset point.',
    },
    {
      id: 11,
      day: 1,
      title: 'Arrival & coffee estate',
      location: 'Madikeri',
      description: 'Check-in, estate walk, evening campfire.',
    },
  ],
  gallery: [photo(22, 1), photo(21, 0)],
  createdAt: '2026-10-01T09:00:00Z',
  updatedAt: '2026-10-10T09:00:00Z',
};

/** GET /agency/tours/1/duplicate: the tour above as a new draft, without dates */
export const MOCK_TOUR_DUPLICATE: TourDuplicate = {
  duplicateOfTourId: MOCK_TOUR_DETAILS.id,
  title: `${MOCK_TOUR_DETAILS.title} (Copy)`,
  destination: MOCK_TOUR_DETAILS.destination,
  categoryId: MOCK_TOUR_DETAILS.categoryId,
  category: MOCK_TOUR_DETAILS.category,
  description: MOCK_TOUR_DETAILS.description,
  durationDays: MOCK_TOUR_DETAILS.durationDays,
  departureDate: null,
  returnDate: null,
  price: MOCK_TOUR_DETAILS.price,
  capacity: MOCK_TOUR_DETAILS.capacity,
  guide: MOCK_TOUR_DETAILS.guide,
  inclusions: MOCK_TOUR_DETAILS.inclusions,
  exclusions: MOCK_TOUR_DETAILS.exclusions,
  cancellation: MOCK_TOUR_DETAILS.cancellation,
  status: 'draft',
  itinerary: MOCK_TOUR_DETAILS.itinerary.map(({ day, title, location, description }) => ({
    day,
    title,
    location,
    description,
  })),
  coverImage: { id: 20, kind: 'cover', url: 'https://example.com/cover.jpg' },
  gallery: [
    { id: 21, kind: 'gallery', url: 'https://example.com/21.jpg' },
    { id: 22, kind: 'gallery', url: 'https://example.com/22.jpg' },
  ],
};
