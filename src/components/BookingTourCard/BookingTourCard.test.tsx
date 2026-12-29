import { render, screen } from '@testing-library/react';
import BookingTourCard from './BookingTourCard';
import { MOCK_BOOKING_TOURS } from './BookingTourCard.mocks';
import { BOOKINGS, ROUTES } from '@/constants/strings';

describe('BookingTourCard', () => {
  // Coorg Weekend Escape: departs 14 Nov 2026, 12 of 16 seats, 1 to confirm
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

  it('shows the cover image, or only the tinted band without one', () => {
    const { rerender } = render(<BookingTourCard tour={tour} />);
    expect(screen.getByTestId('ImageTest')).toHaveAttribute('src', tour.coverImageUrl);

    rerender(<BookingTourCard tour={{ ...tour, coverImageUrl: null }} />);
    expect(screen.queryByTestId('ImageTest')).not.toBeInTheDocument();
    expect(screen.getByText('14')).toBeInTheDocument();
  });

  it('shows the total seats and seats booked', () => {
    render(<BookingTourCard tour={tour} />);

    expect(getStat(BOOKINGS.TOTAL_SEATS)).toHaveTextContent(/^16$/);
    expect(getStat(BOOKINGS.SEATS_BOOKED)).toHaveTextContent(/^12$/);
  });

  it('shows 0 when nothing is booked, and a dash when the API has not sent the count', () => {
    const { rerender } = render(<BookingTourCard tour={{ ...tour, bookedSeats: 0 }} />);
    expect(getStat(BOOKINGS.SEATS_BOOKED)).toHaveTextContent(/^0$/);

    rerender(<BookingTourCard tour={{ ...tour, bookedSeats: undefined }} />);
    expect(getStat(BOOKINGS.SEATS_BOOKED)).toHaveTextContent(BOOKINGS.NOT_AVAILABLE);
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
