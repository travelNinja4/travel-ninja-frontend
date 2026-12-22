import { render, screen, fireEvent } from '@testing-library/react';
import TourCard from './TourCard';
import { MOCK_TOURS } from './TourCard.mocks';
import { FALLBACK_IMAGE_SRC } from '../Image/Image';
import { TOURS } from '@/constants/strings';
import type { Tour } from '@/constants/types';

describe('TourCard', () => {
  // Coorg Weekend Escape: 12 of 16 seats booked
  const tour = MOCK_TOURS[0];

  const getStat = (label: string) => screen.getByText(label).nextElementSibling;

  it('shows the title, status and destination', () => {
    render(<TourCard tour={tour} />);

    expect(screen.getByRole('heading', { level: 3, name: tour.title })).toBeInTheDocument();
    expect(screen.getByTestId('StatusBadgeTest')).toHaveTextContent('Published');
    expect(screen.getByText('Coorg, Karnataka')).toBeInTheDocument();
  });

  it('shows the place, the part of the destination before the comma, on the cover', () => {
    render(<TourCard tour={tour} />);
    expect(screen.getByText('Coorg')).toHaveClass('place');
  });

  it('shows a destination without a comma as the place', () => {
    render(<TourCard tour={{ ...tour, destination: 'North Goa' }} />);
    expect(screen.getAllByText('North Goa')).toHaveLength(2);
  });

  it('formats the departure, price, capacity and occupancy', () => {
    render(<TourCard tour={tour} />);

    expect(getStat(TOURS.DEPARTURE)).toHaveTextContent('14 Nov 2026');
    expect(getStat(TOURS.PRICE)).toHaveTextContent('₹12,500');
    expect(getStat(TOURS.CAPACITY)).toHaveTextContent('12/16');
    expect(getStat(TOURS.OCCUPANCY)).toHaveTextContent('75%');
  });

  it('shows only the capacity when booked seats are unknown', () => {
    const { bookedSeats, ...withoutBookings } = tour;
    render(<TourCard tour={withoutBookings} />);

    expect(bookedSeats).toBeDefined();
    expect(getStat(TOURS.CAPACITY)).toHaveTextContent(/^16$/);
    expect(getStat(TOURS.OCCUPANCY)).toHaveTextContent(TOURS.NOT_AVAILABLE);
  });

  it('does not divide by zero when the capacity is 0', () => {
    render(<TourCard tour={{ ...tour, capacity: 0, bookedSeats: 0 }} />);
    expect(getStat(TOURS.OCCUPANCY)).toHaveTextContent(TOURS.NOT_AVAILABLE);
  });

  it('shows the draft status', () => {
    render(<TourCard tour={{ ...tour, status: 'draft' }} />);
    expect(screen.getByTestId('StatusBadgeTest')).toHaveTextContent('Draft');
  });

  it('shows the fallback image when there is no cover', () => {
    render(<TourCard tour={{ ...tour, coverImageUrl: null }} />);
    expect(screen.getByTestId('ImageTest')).toHaveAttribute('src', FALLBACK_IMAGE_SRC);
  });

  const linkNames = () =>
    screen
      .getAllByRole('link')
      .map((link) => link.getAttribute('aria-label'))
      .filter(Boolean);

  it('offers a draft Edit, its details being one click away through the title', () => {
    render(<TourCard tour={{ ...tour, status: 'draft' }} />);
    expect(screen.getByRole('link', { name: `${TOURS.EDIT} ${tour.title}` })).toHaveAttribute(
      'href',
      '/tours/1/edit',
    );
    expect(linkNames()).toEqual([`${TOURS.EDIT} ${tour.title}`]);
  });

  it('offers a published tour View and Edit', () => {
    render(<TourCard tour={{ ...tour, status: 'published' }} />);
    expect(linkNames()).toEqual([`${TOURS.VIEW} ${tour.title}`, `${TOURS.EDIT} ${tour.title}`]);
    expect(screen.getByRole('link', { name: `${TOURS.VIEW} ${tour.title}` })).toHaveAttribute(
      'href',
      '/tours/1',
    );
    expect(screen.getByRole('link', { name: `${TOURS.EDIT} ${tour.title}` })).toHaveAttribute(
      'href',
      '/tours/1/edit',
    );
  });

  it.each(['ongoing', 'completed'] as const)('offers only View when %s', (status) => {
    render(<TourCard tour={{ ...tour, status }} />);
    expect(linkNames()).toEqual([`${TOURS.VIEW} ${tour.title}`]);
  });

  it('links the title to the tour details screen', () => {
    render(<TourCard tour={tour} />);
    expect(screen.getByRole('link', { name: tour.title })).toHaveAttribute('href', '/tours/1');
  });

  it('calls onPublish with a draft', () => {
    const onPublish = vi.fn<(tour: Tour) => void>();
    const draft = { ...tour, status: 'draft' as const };
    render(<TourCard tour={draft} onPublish={onPublish} />);

    fireEvent.click(screen.getByRole('button', { name: `${TOURS.PUBLISH} ${tour.title}` }));
    expect(onPublish).toHaveBeenCalledWith(draft);
  });

  it.each(['published', 'ongoing', 'completed'] as const)('hides Publish when %s', (status) => {
    render(<TourCard tour={{ ...tour, status }} onPublish={vi.fn()} />);
    expect(screen.queryByRole('button', { name: /^Publish/ })).not.toBeInTheDocument();
  });

  it('hides Publish without onPublish', () => {
    render(<TourCard tour={{ ...tour, status: 'draft' }} />);
    expect(screen.queryByRole('button', { name: /^Publish/ })).not.toBeInTheDocument();
  });

  const openMenu = () =>
    fireEvent.click(screen.getByRole('button', { name: `${TOURS.MORE_ACTIONS} ${tour.title}` }));

  const menuItems = () => screen.getAllByRole('menuitem').map((item) => item.textContent);

  it.each([
    ['draft', [TOURS.DUPLICATE, TOURS.DELETE]],
    ['published', [TOURS.DUPLICATE]],
    ['ongoing', [TOURS.DUPLICATE]],
    ['completed', [TOURS.DUPLICATE]],
  ] as const)('shows the %s actions in the menu', (status, expected) => {
    render(<TourCard tour={{ ...tour, status }} onDelete={vi.fn()} />);
    openMenu();
    expect(menuItems()).toEqual(expected);
  });

  it('calls onDelete with a draft', () => {
    const onDelete = vi.fn<(tour: Tour) => void>();
    const draft = { ...tour, status: 'draft' as const };
    render(<TourCard tour={draft} onDelete={onDelete} />);

    openMenu();
    fireEvent.click(screen.getByRole('menuitem', { name: TOURS.DELETE }));
    expect(onDelete).toHaveBeenCalledWith(draft);
  });

  it('leaves Delete out without onDelete', () => {
    render(<TourCard tour={{ ...tour, status: 'draft' }} />);
    openMenu();
    expect(menuItems()).toEqual([TOURS.DUPLICATE]);
  });

  it('links Duplicate to the duplicate tour page', () => {
    render(<TourCard tour={tour} />);
    openMenu();
    expect(screen.getByRole('menuitem', { name: TOURS.DUPLICATE })).toHaveAttribute(
      'href',
      '/tours/1/duplicate',
    );
  });
});
