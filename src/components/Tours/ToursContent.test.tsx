import { Suspense } from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import ToursContent from './ToursContent';
import { MOCK_TOURS } from '../TourCard/TourCard.mocks';
import { MOCK_FILTER_OPTIONS } from './Tours.mocks';
import { TOURS } from '@/constants/strings';
import type { TourPage, TourSearch } from '@/constants/types';
import { deleteTourAction, publishTourAction } from '@/actions/tours';

const push = vi.fn();
const replace = vi.fn();
const refresh = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push, replace, refresh }) }));

vi.mock('@/actions/tours', () => ({ deleteTourAction: vi.fn(), publishTourAction: vi.fn() }));

const showNotification = vi.fn();
vi.mock('@/providers/NotificationProvider', () => ({
  useNotification: () => ({ showNotification }),
}));

const page = (overrides: Partial<TourPage> = {}): TourPage => ({
  tours: MOCK_TOURS,
  page: 1,
  total: MOCK_TOURS.length,
  pageCount: 1,
  ...overrides,
});

// Resolves the promises inside act, so ToursContent has rendered when this returns
const renderTours = async (tourPage: Partial<TourPage> = {}, filters?: TourSearch) => {
  const props = {
    filterOptionsPromise: Promise.resolve(MOCK_FILTER_OPTIONS),
    filters,
  };
  let rerender: ReturnType<typeof render>['rerender'] = () => {};
  await act(async () => {
    ({ rerender } = render(
      <Suspense>
        <ToursContent toursPromise={Promise.resolve(page(tourPage))} {...props} />
      </Suspense>,
    ));
  });
  // Renders again as a navigation would, with new filters from the URL
  return async (nextFilters: TourSearch) => {
    await act(async () => {
      rerender(
        <Suspense>
          <ToursContent
            toursPromise={Promise.resolve(page(tourPage))}
            {...props}
            filters={nextFilters}
          />
        </Suspense>,
      );
    });
  };
};

const cardTitles = () =>
  screen.queryAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);

const optionLabels = (filterLabel: string) => {
  fireEvent.click(screen.getByRole('combobox', { name: filterLabel }));
  return within(screen.getByRole('listbox'))
    .getAllByRole('option')
    .map((option) => option.textContent);
};

const choose = (filterLabel: string, optionLabel: string) => {
  fireEvent.click(screen.getByRole('combobox', { name: filterLabel }));
  fireEvent.click(within(screen.getByRole('listbox')).getByRole('option', { name: optionLabel }));
};

const pagination = () => screen.getByRole('navigation', { name: 'Pagination' });

describe('ToursContent', () => {
  beforeEach(() => {
    push.mockClear();
    replace.mockClear();
    refresh.mockClear();
    showNotification.mockClear();
    vi.mocked(publishTourAction).mockReset();
    vi.useFakeTimers();
  });
  afterEach(() => vi.useRealTimers());

  it('shows the page of tours against the total from the API', async () => {
    await renderTours({ total: 23, pageCount: 3 });

    expect(cardTitles()).toEqual(MOCK_TOURS.map((tour) => tour.title));
    expect(screen.getByText('Showing 8 of 23')).toBeInTheDocument();
  });

  it('offers the API statuses and categories', async () => {
    await renderTours();

    expect(optionLabels(TOURS.STATUS_FILTER)).toEqual([
      TOURS.ALL_STATUSES,
      ...MOCK_FILTER_OPTIONS.tour_status.map((option) => option.label),
    ]);
    fireEvent.keyDown(screen.getByRole('combobox', { name: TOURS.STATUS_FILTER }), {
      key: 'Escape',
    });
    expect(optionLabels(TOURS.CATEGORY_FILTER)).toEqual([
      TOURS.ALL_CATEGORIES,
      ...MOCK_FILTER_OPTIONS.tour_category.map((option) => option.label),
    ]);
  });

  it('searches from page 1 once typing pauses, keeping the filters', async () => {
    await renderTours({ page: 3 }, { status: 'draft' });

    fireEvent.change(screen.getByRole('searchbox'), { target: { value: ' goa ' } });
    expect(replace).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(300));
    expect(replace).toHaveBeenCalledWith('/tours?status=draft&q=goa', { scroll: false });
    expect(push).not.toHaveBeenCalled();
  });

  it('loads the chosen status from page 1, keeping the search', async () => {
    await renderTours({ page: 3 }, { search: 'goa' });

    choose(TOURS.STATUS_FILTER, 'Completed');
    expect(push).toHaveBeenCalledWith('/tours?status=completed&q=goa', { scroll: false });

    choose(TOURS.STATUS_FILTER, TOURS.ALL_STATUSES);
    expect(push).toHaveBeenLastCalledWith('/tours?q=goa', { scroll: false });
  });

  it('filters by category id', async () => {
    await renderTours({}, { status: 'published' });

    choose(TOURS.CATEGORY_FILTER, 'Beach');
    expect(push).toHaveBeenCalledWith('/tours?status=published&category=6', { scroll: false });
  });

  it('shows the filters from the URL', async () => {
    await renderTours({}, { search: 'goa', status: 'draft', categoryId: 6 });

    expect(screen.getByRole('searchbox')).toHaveValue('goa');
    expect(screen.getByRole('combobox', { name: TOURS.STATUS_FILTER })).toHaveValue('Draft');
    expect(screen.getByRole('combobox', { name: TOURS.CATEGORY_FILTER })).toHaveValue('Beach');
  });

  it('resets the search box when the URL search changes from elsewhere', async () => {
    const navigate = await renderTours({}, { search: 'goa' });

    await navigate({});
    expect(screen.getByRole('searchbox')).toHaveValue('');
  });

  it('keeps typed text when its own search lands', async () => {
    const navigate = await renderTours();

    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'goa ' } });
    act(() => vi.advanceTimersByTime(300));
    await navigate({ search: 'goa' });

    expect(screen.getByRole('searchbox')).toHaveValue('goa ');
  });

  it('shows a no-matches message when filters match nothing', async () => {
    await renderTours({ tours: [], total: 0, pageCount: 0 }, { categoryId: 2 });
    expect(screen.getByText(TOURS.NO_MATCHES_TITLE)).toBeInTheDocument();
  });

  it('links to every page, keeping the filters', async () => {
    await renderTours({ total: 23, pageCount: 3 }, { status: 'published', search: 'goa' });

    expect(within(pagination()).getByText('1')).toHaveAttribute('aria-current', 'page');
    expect(within(pagination()).getByRole('link', { name: 'Page 3' })).toHaveAttribute(
      'href',
      '/tours?page=3&status=published&q=goa',
    );
  });

  it('links back to earlier pages from a later one', async () => {
    await renderTours({ page: 2, total: 12, pageCount: 2 });

    expect(within(pagination()).getByText('2')).toHaveAttribute('aria-current', 'page');
    expect(within(pagination()).getByRole('link', { name: 'Page 1' })).toHaveAttribute(
      'href',
      '/tours',
    );
    expect(within(pagination()).queryByRole('link', { name: 'Page 3' })).not.toBeInTheDocument();
  });

  it('explains an empty page past the last one', async () => {
    await renderTours({ tours: [], page: 4, total: 12, pageCount: 2 });
    expect(screen.getByText(TOURS.PAGE_EMPTY_TITLE)).toBeInTheDocument();
  });

  it('shows the empty state when the agency has no tours', async () => {
    await renderTours({ tours: [], total: 0, pageCount: 0 });
    expect(screen.getByText(TOURS.EMPTY_TITLE)).toBeInTheDocument();
  });

  describe('publishing a draft', () => {
    const tour = MOCK_TOURS.find(({ status }) => status === 'draft')!;
    const publishButton = () =>
      screen.getByRole('button', { name: `${TOURS.PUBLISH} ${tour.title}` });
    const dialog = () => screen.queryByRole('alertdialog', { name: TOURS.PUBLISH_TITLE });

    it('shows Publish on drafts only', async () => {
      await renderTours();
      const drafts = MOCK_TOURS.filter(({ status }) => status === 'draft');
      expect(screen.getAllByRole('button', { name: /^Publish / })).toHaveLength(drafts.length);
    });

    it('asks for confirmation and keeps the draft on Cancel', async () => {
      await renderTours();
      fireEvent.click(publishButton());
      expect(dialog()).toHaveTextContent(tour.title);

      fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
      expect(dialog()).not.toBeInTheDocument();
      expect(publishTourAction).not.toHaveBeenCalled();
    });

    it('publishes the confirmed draft and reports it', async () => {
      vi.mocked(publishTourAction).mockResolvedValue({ success: true, data: undefined });
      await renderTours();
      fireEvent.click(publishButton());
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: TOURS.PUBLISH_CONFIRM }));
      });

      expect(publishTourAction).toHaveBeenCalledWith(tour.id);
      expect(showNotification).toHaveBeenCalledWith(TOURS.PUBLISHED, tour.title, 'success');
      expect(dialog()).not.toBeInTheDocument();
    });

    it('shows the API’s error when the publish fails', async () => {
      vi.mocked(publishTourAction).mockResolvedValue({
        success: false,
        errors: ['Add a departure and return date before publishing'],
      });
      await renderTours();
      fireEvent.click(publishButton());
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: TOURS.PUBLISH_CONFIRM }));
      });

      expect(showNotification).toHaveBeenCalledWith(
        'Error!',
        'Add a departure and return date before publishing',
        'error',
      );
      expect(dialog()).not.toBeInTheDocument();
    });
  });

  describe('deleting a draft', () => {
    const tour = MOCK_TOURS.find(({ status }) => status === 'draft')!;
    // Delete sits in the card's ⋮ menu
    const pickDelete = () => {
      fireEvent.click(screen.getByRole('button', { name: `${TOURS.MORE_ACTIONS} ${tour.title}` }));
      fireEvent.click(screen.getByRole('menuitem', { name: TOURS.DELETE }));
    };
    const dialog = () => screen.queryByRole('alertdialog', { name: TOURS.DELETE_TITLE });
    const confirm = () =>
      act(async () => {
        fireEvent.click(screen.getByRole('button', { name: TOURS.DELETE_CONFIRM }));
      });

    beforeEach(() => vi.mocked(deleteTourAction).mockReset());

    it('asks for confirmation and keeps the draft on Cancel', async () => {
      await renderTours();
      pickDelete();
      expect(dialog()).toHaveTextContent(tour.title);

      fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
      expect(dialog()).not.toBeInTheDocument();
      expect(deleteTourAction).not.toHaveBeenCalled();
    });

    it('deletes the confirmed draft, reports it and reloads the list', async () => {
      vi.mocked(deleteTourAction).mockResolvedValue({ success: true, data: undefined });
      await renderTours();
      pickDelete();
      await confirm();

      expect(deleteTourAction).toHaveBeenCalledWith(tour.id);
      expect(showNotification).toHaveBeenCalledWith(TOURS.DELETED, tour.title, 'success');
      expect(refresh).toHaveBeenCalled();
      expect(dialog()).not.toBeInTheDocument();
    });

    it('shows the API’s error when the delete fails', async () => {
      vi.mocked(deleteTourAction).mockResolvedValue({
        success: false,
        errors: ['Tour has bookings'],
      });
      await renderTours();
      pickDelete();
      await confirm();

      expect(showNotification).toHaveBeenCalledWith('Error!', 'Tour has bookings', 'error');
      expect(refresh).not.toHaveBeenCalled();
      expect(dialog()).not.toBeInTheDocument();
    });

    it('steps back a page after deleting the last tour on a later page', async () => {
      vi.mocked(deleteTourAction).mockResolvedValue({ success: true, data: undefined });
      await renderTours({ tours: [tour], page: 3, total: 25, pageCount: 3 });
      pickDelete();
      await confirm();

      expect(replace).toHaveBeenCalledWith('/tours?page=2', { scroll: false });
      expect(refresh).not.toHaveBeenCalled();
    });
  });
});
