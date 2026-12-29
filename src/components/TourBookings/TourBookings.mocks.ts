import type { BookingsTour, TourBooking } from '@/constants/types';

const booking = (
  overrides: Partial<TourBooking> & Pick<TourBooking, 'id' | 'reference' | 'customerName'>,
): TourBooking => ({
  travelers: 2,
  paymentStatus: 'paid',
  status: 'confirmed',
  ...overrides,
});

/** The tour the bookings below are on */
export const MOCK_BOOKINGS_TOUR: BookingsTour = {
  id: 3,
  title: 'Hampi Heritage Trail',
  destination: 'Hampi, Karnataka',
  departureDate: '2026-12-05',
};

/** One tour's bookings for stories and tests, shaped like the POST /agency/tours/{id}/bookings/search response. */
export const MOCK_TOUR_BOOKINGS: TourBooking[] = [
  booking({
    id: 39,
    reference: 'TN-2026-1039',
    customerName: 'Aditya Rao',
    travelers: 1,
  }),
  booking({
    id: 35,
    reference: 'TN-2026-1035',
    customerName: 'Ishaan Verma',
    travelers: 3,
  }),
  booking({ id: 30, reference: 'TN-2026-1030', customerName: 'Tara Bose' }),
  booking({ id: 26, reference: 'TN-2026-1026', customerName: 'Sameer Kulkarni' }),
  booking({
    id: 21,
    reference: 'TN-2026-1021',
    customerName: 'Nisha Menon',
    status: 'cancelled',
    paymentStatus: 'refunded',
  }),
];
