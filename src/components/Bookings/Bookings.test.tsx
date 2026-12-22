import { act, fireEvent, render, screen } from '@testing-library/react';
import Bookings from './Bookings';
import { MOCK_BOOKING_TOURS } from '../BookingTourCard/BookingTourCard.mocks';
import { BOOKINGS, TOURS } from '@/constants/strings';
import type { BookingTourPage } from '@/constants/types';

const renderLoaded = async () => {
  await act(async () => {
    render(
      <Bookings
        tours={Promise.resolve({
          tours: MOCK_BOOKING_TOURS,
          page: 1,
          total: MOCK_BOOKING_TOURS.length,
          pageCount: 1,
        })}
      />,
    );
  });
};

describe('Bookings', () => {
  it('shows the header and a skeleton while the tours load', () => {
    render(<Bookings tours={new Promise<BookingTourPage>(() => {})} />);

    expect(
      screen.getByRole('heading', { level: 1, name: BOOKINGS.PAGE_TITLE }),
    ).toBeInTheDocument();
    expect(screen.getByRole('status', { name: BOOKINGS.LOADING })).toBeInTheDocument();
  });

  it('shows a card per tour with View bookings in place of the tour actions', async () => {
    await renderLoaded();

    expect(screen.queryByRole('status', { name: BOOKINGS.LOADING })).not.toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(MOCK_BOOKING_TOURS.length);
    expect(screen.getAllByRole('link', { name: /^View bookings/ })).toHaveLength(
      MOCK_BOOKING_TOURS.length,
    );
    expect(
      screen.queryByRole('link', { name: new RegExp(`^${TOURS.EDIT} `) }),
    ).not.toBeInTheDocument();
  });

  it('narrows the grid to the tour picked in the dropdown', async () => {
    await renderLoaded();
    const [tour] = MOCK_BOOKING_TOURS;

    fireEvent.click(screen.getByRole('combobox', { name: BOOKINGS.TOUR_FILTER }));
    fireEvent.click(screen.getByRole('option', { name: tour.title }));

    const headings = screen.getAllByRole('heading', { level: 3 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent(tour.title);
  });
});
