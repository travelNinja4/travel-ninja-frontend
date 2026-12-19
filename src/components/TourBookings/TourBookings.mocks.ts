import type { TourBooking } from '@/constants/types';

const booking = (
  overrides: Partial<TourBooking> & Pick<TourBooking, 'id' | 'reference' | 'customerName'>,
): TourBooking => ({
  tourTitle: 'Hampi Heritage Trail',
  departureDate: '2026-12-05',
  travelers: 2,
  amount: 29800,
  status: 'confirmed',
  ...overrides,
});

/** One tour's bookings for stories and tests, shaped like the POST /bookings/search response. */
export const MOCK_TOUR_BOOKINGS: TourBooking[] = [
  booking({
    id: 39,
    reference: 'TN-2026-1039',
    customerName: 'Aditya Rao',
    travelers: 1,
    amount: 14900,
  }),
  booking({
    id: 35,
    reference: 'TN-2026-1035',
    customerName: 'Ishaan Verma',
    travelers: 3,
    amount: 44700,
  }),
  booking({ id: 30, reference: 'TN-2026-1030', customerName: 'Tara Bose', status: 'pending' }),
  booking({ id: 26, reference: 'TN-2026-1026', customerName: 'Sameer Kulkarni' }),
  booking({
    id: 21,
    reference: 'TN-2026-1021',
    customerName: 'Nisha Menon',
    status: 'cancelled',
  }),
];
