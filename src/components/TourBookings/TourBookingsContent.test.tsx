import { Suspense } from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import TourBookingsContent from './TourBookingsContent';
import { MOCK_BOOKINGS_TOUR, MOCK_TOUR_BOOKINGS } from './TourBookings.mocks';
import { BOOKINGS } from '@/constants/strings';
import type { TourBookingPage } from '@/constants/types';

const replace = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }));

const TOUR_ID = 3;

const page = (overrides: Partial<TourBookingPage> = {}): TourBookingPage => ({
  tour: MOCK_BOOKINGS_TOUR,
  bookings: MOCK_TOUR_BOOKINGS,
  page: 1,
  total: MOCK_TOUR_BOOKINGS.length,
  pageCount: 1,
  ...overrides,
});

// Resolves the promise inside act, so TourBookingsContent has rendered when this returns
const renderBookings = async (bookingPage: Partial<TourBookingPage> = {}, search?: string) => {
  await act(async () => {
    render(
      <Suspense>
        <TourBookingsContent
          tourId={TOUR_ID}
          bookingsPromise={Promise.resolve(page(bookingPage))}
          search={search}
        />
      </Suspense>,
    );
  });
};

describe('TourBookingsContent', () => {
  beforeEach(() => {
    replace.mockClear();
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows only the reference, customer, travelers and payment', async () => {
    await renderBookings();

    // hidden: jsdom applies the phone styles, which hide the Reference column
    const headers = screen
      .getAllByRole('columnheader', { hidden: true })
      .map((header) => header.textContent);
    expect(headers).toEqual([
      BOOKINGS.REFERENCE,
      BOOKINGS.CUSTOMER,
      BOOKINGS.TRAVELERS,
      BOOKINGS.PAYMENT,
    ]);
  });

  it('shows a row per booking, with the reference under the name for phones', async () => {
    await renderBookings();

    const cells = (name: RegExp) =>
      within(screen.getByRole('row', { name }))
        .getAllByRole('cell', { hidden: true })
        .map((cell) => cell.textContent);
    expect(cells(/TN-2026-1035/)).toEqual([
      'TN-2026-1035',
      'Ishaan VermaTN-2026-1035',
      '3',
      'Paid',
    ]);
    expect(cells(/TN-2026-1021/)).toEqual([
      'TN-2026-1021',
      'Nisha MenonTN-2026-1021',
      '2',
      'Refunded',
    ]);
  });

  it('shows a dash for a booking without a reference', async () => {
    await renderBookings({ bookings: [{ ...MOCK_TOUR_BOOKINGS[0], reference: null }] });
    expect(screen.getByText(BOOKINGS.NOT_AVAILABLE)).toBeInTheDocument();
  });

  it('has a search box and no dropdowns', async () => {
    await renderBookings({}, 'tara');
    expect(screen.getByRole('searchbox')).toHaveValue('tara');
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });

  it('searches from page 1 once typing pauses', async () => {
    await renderBookings({ page: 2, pageCount: 3 });

    fireEvent.change(screen.getByRole('searchbox'), { target: { value: ' tara ' } });
    expect(replace).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(300));
    expect(replace).toHaveBeenCalledExactlyOnceWith(`/bookings/${TOUR_ID}?q=tara`, {
      scroll: false,
    });
  });

  it('keeps the search in the page links', async () => {
    await renderBookings({ total: 28, pageCount: 3 }, 'tara');
    expect(screen.getByRole('link', { name: 'Page 2' })).toHaveAttribute(
      'href',
      `/bookings/${TOUR_ID}?page=2&q=tara`,
    );
  });

  it.each([
    ['no bookings yet', 1, undefined, BOOKINGS.EMPTY_TITLE],
    ['no matches', 1, 'zzz', BOOKINGS.NO_MATCHES_TITLE],
    ['a page past the last one', 4, undefined, BOOKINGS.PAGE_EMPTY_TITLE],
  ])('explains %s', async (_, pageNumber, search, title) => {
    await renderBookings({ bookings: [], total: 0, pageCount: 0, page: pageNumber }, search);
    expect(screen.getByText(title)).toBeInTheDocument();
  });
});
