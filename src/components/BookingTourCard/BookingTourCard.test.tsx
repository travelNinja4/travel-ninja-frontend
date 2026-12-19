import { render, screen } from '@testing-library/react';
import BookingTourCard from './BookingTourCard';
import { MOCK_BOOKING_TOURS } from './BookingTourCard.mocks';
import { BOOKINGS, ROUTES } from '@/constants/strings';

describe('BookingTourCard', () => {
  // Coorg Weekend Escape: departs 14 Nov 2026, 12 of 16 seats, 5 bookings, 1 to confirm
  const tour = MOCK_BOOKING_TOURS[0];

  const getStat = (label: string) => screen.getByText(label).nextElementSibling;

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows the date badge, title and destination', () => {
    render(<BookingTourCard tour={tour} />);

    expect(screen.getByText('14')).toBeInTheDocument();
    expect(screen.getByText('Nov')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: tour.title })).toBeInTheDocument();
    expect(screen.getByText(/Coorg, Karnataka/)).toBeInTheDocument();
  });

  it('shows the bookings, seats and collected stats', () => {
    render(<BookingTourCard tour={tour} />);

    expect(getStat(BOOKINGS.BOOKINGS)).toHaveTextContent('5');
    expect(getStat(BOOKINGS.SEATS)).toHaveTextContent('12/16');
    expect(getStat(BOOKINGS.COLLECTED)).toHaveTextContent('₹1,12,500');
  });

  it('shows a dash for a summary the API has not sent', () => {
    render(
      <BookingTourCard
        tour={{ ...tour, bookingCount: undefined, collected: undefined, bookedSeats: undefined }}
      />,
    );

    expect(getStat(BOOKINGS.BOOKINGS)).toHaveTextContent(BOOKINGS.NOT_AVAILABLE);
    expect(getStat(BOOKINGS.SEATS)).toHaveTextContent(BOOKINGS.NOT_AVAILABLE);
    expect(getStat(BOOKINGS.COLLECTED)).toHaveTextContent(BOOKINGS.NOT_AVAILABLE);
  });

  it('shows the requests waiting to be confirmed only when there are some', () => {
    const { rerender } = render(<BookingTourCard tour={tour} />);
    expect(screen.getByText(`1 ${BOOKINGS.TO_CONFIRM}`)).toBeInTheDocument();

    rerender(<BookingTourCard tour={{ ...tour, pendingCount: 0 }} />);
    expect(screen.queryByText(new RegExp(BOOKINGS.TO_CONFIRM))).not.toBeInTheDocument();
  });

  it.each([
    ['2026-11-20', BOOKINGS.DEPARTED],
    ['2026-11-14', BOOKINGS.DEPARTS_TODAY],
    ['2026-11-13', BOOKINGS.TOMORROW],
    ['2026-10-16', 'in 29 days'],
  ])('on %s says the tour has %s', (today, label) => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(`${today}T10:00:00`));
    render(<BookingTourCard tour={tour} />);

    expect(screen.getByText(`· ${label}`, { exact: false })).toBeInTheDocument();
  });

  it('fills the bar by seats booked and turns it amber once sold out', () => {
    const { container, rerender } = render(<BookingTourCard tour={tour} />);
    const fill = () => container.querySelector('.fill') as HTMLElement;

    expect(fill()).toHaveStyle({ width: '75%' });
    expect(fill()).not.toHaveClass('full');

    rerender(<BookingTourCard tour={{ ...tour, bookedSeats: 16 }} />);
    expect(fill()).toHaveStyle({ width: '100%' });
    expect(fill()).toHaveClass('full');
  });

  it("links View bookings to the tour's bookings screen", () => {
    render(<BookingTourCard tour={tour} />);

    expect(
      screen.getByRole('link', { name: `${BOOKINGS.VIEW_BOOKINGS} ${tour.title}` }),
    ).toHaveAttribute('href', `${ROUTES.BOOKINGS}/${tour.id}`);
  });
});
