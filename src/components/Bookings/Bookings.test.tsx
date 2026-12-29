import { act, fireEvent, render, screen, within } from '@testing-library/react';
import Bookings from './Bookings';
import { MOCK_BOOKING_TOURS } from '../BookingTourCard/BookingTourCard.mocks';
import { BOOKINGS, TOURS } from '@/constants/strings';
import type { BookingTourPage } from '@/constants/types';

const replace = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }));

const bookings = (overrides: Partial<BookingTourPage> = {}, search?: string) => (
  <Bookings
    tours={Promise.resolve({
      tours: MOCK_BOOKING_TOURS,
      page: 1,
      total: MOCK_BOOKING_TOURS.length,
      pageCount: 1,
      ...overrides,
    })}
    search={search}
  />
);

const renderLoaded = async (overrides?: Partial<BookingTourPage>, search?: string) => {
  let rerender: ReturnType<typeof render>['rerender'] = () => {};
  await act(async () => {
    ({ rerender } = render(bookings(overrides, search)));
  });
  // Renders again as a navigation would, with a new search from the URL
  return (nextSearch?: string) =>
    act(async () => {
      rerender(bookings(overrides, nextSearch));
    });
};

const searchBox = () => screen.getByRole('searchbox', { name: BOOKINGS.TOUR_SEARCH_PLACEHOLDER });

describe('Bookings', () => {
  beforeEach(() => {
    replace.mockClear();
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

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

  it('searches from page 1 once typing pauses', async () => {
    await renderLoaded({ page: 3, pageCount: 3 });

    fireEvent.change(searchBox(), { target: { value: ' coorg ' } });
    expect(replace).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(300));
    expect(replace).toHaveBeenCalledExactlyOnceWith('/bookings?q=coorg', { scroll: false });
  });

  it('shows every tour again when the search is cleared', async () => {
    await renderLoaded({}, 'coorg');
    expect(searchBox()).toHaveValue('coorg');

    fireEvent.change(searchBox(), { target: { value: '' } });
    expect(replace).toHaveBeenCalledWith('/bookings', { scroll: false });
  });

  it('keeps typed text when its own search lands, and follows the URL otherwise', async () => {
    const navigate = await renderLoaded();
    fireEvent.change(searchBox(), { target: { value: 'coorg ' } });
    act(() => vi.advanceTimersByTime(300));

    await navigate('coorg');
    expect(searchBox()).toHaveValue('coorg ');

    await navigate();
    expect(searchBox()).toHaveValue('');
  });

  it('keeps the search in the page links', async () => {
    await renderLoaded({ total: 30, pageCount: 3 }, 'coorg');

    const pagination = screen.getByRole('navigation', { name: 'Pagination' });
    expect(within(pagination).getByRole('link', { name: 'Page 3' })).toHaveAttribute(
      'href',
      '/bookings?page=3&q=coorg',
    );
  });

  it.each([
    ['no published tours', 1, undefined, BOOKINGS.NO_TOURS_TITLE],
    ['no matches', 1, 'goa', BOOKINGS.NO_TOUR_MATCHES_TITLE],
    ['a page past the last one', 4, undefined, TOURS.PAGE_EMPTY_TITLE],
  ])('explains %s', async (_, page, search, title) => {
    await renderLoaded({ tours: [], total: 0, pageCount: 0, page }, search);
    expect(screen.getByText(title)).toBeInTheDocument();
  });
});
