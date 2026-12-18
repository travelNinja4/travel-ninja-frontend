import { Suspense } from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import TourBookingsContent from './TourBookingsContent';
import { MOCK_TOUR_BOOKINGS } from './TourBookings.mocks';
import { BOOKINGS } from '@/constants/strings';
import type { TourBookingPage, TourBookingSearch } from '@/constants/types';

const push = vi.fn();
const replace = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push, replace }) }));

const TOUR_ID = 3;

const page = (overrides: Partial<TourBookingPage> = {}): TourBookingPage => ({
  bookings: MOCK_TOUR_BOOKINGS,
  page: 1,
  total: MOCK_TOUR_BOOKINGS.length,
  pageCount: 1,
  ...overrides,
});

// Resolves the promise inside act, so TourBookingsContent has rendered when this returns
const renderBookings = async (
  bookingPage: Partial<TourBookingPage> = {},
  filters?: TourBookingSearch,
) => {
  await act(async () => {
    render(
      <Suspense>
        <TourBookingsContent
          tourId={TOUR_ID}
          bookingsPromise={Promise.resolve(page(bookingPage))}
          filters={filters}
        />
      </Suspense>,
    );
  });
};

describe('TourBookingsContent', () => {
  beforeEach(() => {
    push.mockClear();
    replace.mockClear();
  });

  it('shows every column except payment', async () => {
    await renderBookings();

    const headers = screen.getAllByRole('columnheader').map((header) => header.textContent);
    expect(headers).toEqual([
      BOOKINGS.REFERENCE,
      BOOKINGS.CUSTOMER,
      BOOKINGS.TOUR,
      BOOKINGS.DEPARTURE,
      BOOKINGS.TRAVELERS,
      BOOKINGS.AMOUNT,
      BOOKINGS.STATUS,
      BOOKINGS.ACTIONS,
    ]);
  });

  it('shows a row per booking with its formatted values', async () => {
    await renderBookings();

    const row = screen.getByRole('row', { name: /TN-2026-1035/ });
    expect(within(row).getByText('Ishaan Verma')).toBeInTheDocument();
    expect(within(row).getByText('5 Dec 2026')).toBeInTheDocument();
    expect(within(row).getByText('₹44,700')).toBeInTheDocument();
    expect(within(row).getByText('Confirmed')).toBeInTheDocument();
    expect(
      within(row).getByRole('button', { name: `${BOOKINGS.ACTIONS_FOR} TN-2026-1035` }),
    ).toBeInTheDocument();
  });

  it('filters by status through the URL, back on page 1', async () => {
    await renderBookings({ page: 2, pageCount: 3 }, { search: 'tara' });

    fireEvent.click(screen.getByRole('combobox', { name: BOOKINGS.STATUS_FILTER }));
    fireEvent.click(screen.getByRole('option', { name: 'Pending' }));

    expect(push).toHaveBeenCalledWith(`/bookings/${TOUR_ID}?status=pending&q=tara`, {
      scroll: false,
    });
  });

  it('says nothing matches when filters leave no bookings', async () => {
    await renderBookings({ bookings: [], total: 0, pageCount: 0 }, { status: 'cancelled' });
    expect(screen.getByText(BOOKINGS.NO_MATCHES_TITLE)).toBeInTheDocument();
  });

  it('says the tour has no bookings yet without filters', async () => {
    await renderBookings({ bookings: [], total: 0, pageCount: 0 });
    expect(screen.getByText(BOOKINGS.EMPTY_TITLE)).toBeInTheDocument();
  });
});
