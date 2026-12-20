import { render, screen, within } from '@testing-library/react';
import TourView from './TourView';
import TourViewSkeleton from './TourViewSkeleton';
import { MOCK_TOUR_DETAILS } from '../TourForm/TourForm.mocks';
import { TOUR_VIEW } from '@/constants/strings';
import type { TourDetails } from '@/constants/types';

describe('TourView', () => {
  // Coorg Weekend Escape: published, 12 of 16 seats booked, 2 itinerary days and 2 photos out of order
  const tour = MOCK_TOUR_DETAILS;

  const section = (name: string) => within(screen.getByRole('region', { name }));
  const summaryValue = (label: string) =>
    section(TOUR_VIEW.SUMMARY).getByText(label).nextElementSibling;

  it('shows the title, status, destination and dates', () => {
    render(<TourView tour={tour} />);
    expect(screen.getByRole('heading', { level: 1, name: tour.title })).toBeInTheDocument();
    expect(screen.getByTestId('StatusBadgeTest')).toHaveTextContent('Published');
    expect(screen.getByText(tour.destination)).toBeInTheDocument();
    expect(screen.getByText('14 Nov 2026 – 16 Nov 2026')).toBeInTheDocument();
    expect(screen.getByAltText(`${TOUR_VIEW.COVER}: ${tour.title}`)).toBeInTheDocument();
  });

  it('shows the schedule and pricing summary', () => {
    render(<TourView tour={tour} />);
    expect(summaryValue(TOUR_VIEW.DEPARTURE)).toHaveTextContent('14 Nov 2026');
    expect(summaryValue(TOUR_VIEW.RETURN)).toHaveTextContent('16 Nov 2026');
    expect(summaryValue(TOUR_VIEW.DURATION)).toHaveTextContent('3 days · 2 nights');
    expect(summaryValue(TOUR_VIEW.PRICE)).toHaveTextContent('₹12,500');
    expect(summaryValue(TOUR_VIEW.CAPACITY)).toHaveTextContent('12 / 16 booked');
    expect(summaryValue(TOUR_VIEW.GUIDE)).toHaveTextContent('Arjun Mehta');
    expect(summaryValue(TOUR_VIEW.CATEGORY)).toHaveTextContent('Nature');
  });

  it('shows only the seat count when bookings aren’t known', () => {
    render(<TourView tour={{ ...tour, bookedSeats: undefined }} />);
    expect(summaryValue(TOUR_VIEW.CAPACITY)).toHaveTextContent(/^16$/);
  });

  it('lists the itinerary in day order', () => {
    render(<TourView tour={tour} />);
    const days = section(TOUR_VIEW.ITINERARY).getAllByRole('heading', { level: 3 });
    expect(days.map((day) => day.textContent)).toEqual([
      'Arrival & coffee estate',
      'Abbey Falls & Raja’s Seat',
    ]);
    expect(section(TOUR_VIEW.ITINERARY).getByText('Day 1 · Madikeri')).toBeInTheDocument();
  });

  it('shows the inclusions, exclusions and cancellation policy', () => {
    render(<TourView tour={tour} />);
    const policies = section(TOUR_VIEW.INCLUSIONS_TITLE);
    expect(policies.getByText('Stay')).toBeInTheDocument();
    expect(policies.getByText('Breakfast')).toBeInTheDocument();
    expect(policies.getByText('Flights')).toBeInTheDocument();
    expect(policies.getByText(tour.cancellation)).toBeInTheDocument();
  });

  it('shows the gallery in its saved order, each photo opening full size in a new tab', () => {
    render(<TourView tour={tour} />);
    const links = section(TOUR_VIEW.GALLERY).getAllByRole('link');
    // Photo 21 has sortOrder 0, photo 22 sortOrder 1
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      tour.gallery[1].url,
      tour.gallery[0].url,
    ]);
    expect(links[0]).toHaveAttribute('target', '_blank');
  });

  it('links to the tour’s bookings, and to Edit only for drafts', () => {
    const { unmount } = render(<TourView tour={tour} />);
    expect(screen.getByRole('link', { name: TOUR_VIEW.VIEW_BOOKINGS })).toHaveAttribute(
      'href',
      `/bookings/${tour.id}`,
    );
    expect(screen.queryByRole('link', { name: TOUR_VIEW.EDIT })).not.toBeInTheDocument();
    unmount();

    render(<TourView tour={{ ...tour, status: 'draft' }} />);
    expect(screen.getByRole('link', { name: TOUR_VIEW.EDIT })).toHaveAttribute(
      'href',
      `/tours/${tour.id}/edit`,
    );
  });

  it('says so when a section is empty', () => {
    const empty: TourDetails = {
      ...tour,
      description: '',
      itinerary: [],
      inclusions: [],
      exclusions: [],
      cancellation: '',
      gallery: [],
    };
    render(<TourView tour={empty} />);
    expect(screen.getByText(TOUR_VIEW.NO_DESCRIPTION)).toBeInTheDocument();
    expect(screen.getByText(TOUR_VIEW.NO_ITINERARY)).toBeInTheDocument();
    expect(screen.getAllByText(TOUR_VIEW.NOTHING_LISTED)).toHaveLength(2);
    expect(screen.getByText(TOUR_VIEW.NO_CANCELLATION)).toBeInTheDocument();
    expect(screen.getByText(TOUR_VIEW.NO_PHOTOS)).toBeInTheDocument();
  });
});

describe('TourViewSkeleton', () => {
  it('announces that the tour is loading', () => {
    render(<TourViewSkeleton />);
    expect(screen.getByRole('status', { name: TOUR_VIEW.LOADING })).toBeInTheDocument();
  });
});
