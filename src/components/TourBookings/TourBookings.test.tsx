import { act, render, screen } from '@testing-library/react';
import TourBookings from './TourBookings';
import { MOCK_BOOKINGS_TOUR, MOCK_TOUR_BOOKINGS } from './TourBookings.mocks';
import { BOOKINGS } from '@/constants/strings';
import type { BookingsTour, TourBookingPage } from '@/constants/types';

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn() }) }));

const renderTour = async (tour: BookingsTour) => {
  const bookings = Promise.resolve({
    tour,
    bookings: MOCK_TOUR_BOOKINGS,
    page: 1,
    total: MOCK_TOUR_BOOKINGS.length,
    pageCount: 1,
  });
  await act(async () => {
    render(<TourBookings tourId={tour.id} bookings={bookings} />);
  });
};

describe('TourBookings', () => {
  it('shows a skeleton while the bookings load', () => {
    render(<TourBookings tourId={3} bookings={new Promise<TourBookingPage>(() => {})} />);
    expect(screen.getByRole('status', { name: BOOKINGS.LOADING_BOOKINGS })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
  });

  it('titles the page with the tour, its destination and departure date', async () => {
    await renderTour(MOCK_BOOKINGS_TOUR);

    expect(
      screen.getByRole('heading', { level: 1, name: MOCK_BOOKINGS_TOUR.title }),
    ).toBeInTheDocument();
    expect(screen.getByText(MOCK_BOOKINGS_TOUR.destination)).toBeInTheDocument();
    expect(screen.getByText('5 Dec 2026')).toHaveAttribute('datetime', '2026-12-05');
  });

  it('leaves out the departure when the tour has no date', async () => {
    await renderTour({ ...MOCK_BOOKINGS_TOUR, departureDate: null });
    expect(screen.queryByText(new RegExp(`^${BOOKINGS.DEPARTS}`))).not.toBeInTheDocument();
  });
});
