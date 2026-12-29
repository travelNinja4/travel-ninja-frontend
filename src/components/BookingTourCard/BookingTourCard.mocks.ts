import { MOCK_TOURS } from '../TourCard/TourCard.mocks';
import type { BookingTour } from '@/constants/types';

/** Requests waiting to be confirmed on the first tours, in MOCK_TOURS order */
const PENDING_COUNTS = [1, 0, 1];

/** Sample tours as the bookings screen shows them, for stories and tests. */
export const MOCK_BOOKING_TOURS: BookingTour[] = MOCK_TOURS.map((tour, index) => ({
  ...tour,
  pendingCount: PENDING_COUNTS[index],
}));
