import { MOCK_TOURS } from '../TourCard/TourCard.mocks';
import type { BookingTour } from '@/constants/types';

/** Bookings summaries for the first tours, in MOCK_TOURS order */
const SUMMARIES: Pick<BookingTour, 'bookingCount' | 'collected' | 'pendingCount'>[] = [
  { bookingCount: 5, collected: 112500, pendingCount: 1 },
  { bookingCount: 5, collected: 264000 },
  { bookingCount: 4, collected: 89400, pendingCount: 1 },
  { bookingCount: 4, collected: 346500 },
  { bookingCount: 2, collected: 48000 },
];

/** Sample tours with their bookings summary, for stories and tests. */
export const MOCK_BOOKING_TOURS: BookingTour[] = MOCK_TOURS.map((tour, index) => ({
  ...tour,
  ...SUMMARIES[index],
}));
