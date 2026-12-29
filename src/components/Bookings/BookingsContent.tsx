/**
 * The tour search above one page of the published tours grid, each card ending
 * in a View bookings link, with pagination in the grid's footer.
 *
 * It reads the page from a promise the page started, so it must render inside
 * a Suspense boundary (Bookings provides one).
 *
 * - The search and page live in the URL and are applied by the API, so only
 *   one page of tours is ever loaded. A new search goes back to page 1.
 * - Searches are transitions: the current tours stay on screen (dimmed) while
 *   the matches load, and a newer search replaces an older one still in flight.
 * - Searches replace the current history entry, so Back doesn't step through
 *   every term typed.
 */
'use client';

import { use, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import clsx from 'clsx';
import BookingTourCard from '../BookingTourCard';
import Pagination from '../Pagination';
import SearchInput from '../SearchInput';
import TourList from '../TourList';
import { BOOKINGS, TOURS } from '@/constants/strings';
import type { BookingTour, BookingTourPage } from '@/constants/types';
import { bookingsHref } from '@/utils/toursQuery';
import styles from './Bookings.module.scss';

const renderCard = (tour: BookingTour, preload: boolean) => (
  <BookingTourCard tour={tour} preload={preload} />
);

/**
 * Define the props available for the BookingsContent component.
 */
interface BookingsContentProps {
  /**
   * The page of tours to show. Suspends until the promise resolves; a
   * rejection reaches the nearest error boundary.
   */
  toursPromise: Promise<BookingTourPage>;

  /**
   * The search term from the URL, applied by the API.
   */
  search?: string;
}

export default function BookingsContent({ toursPromise, search = '' }: BookingsContentProps) {
  const { tours, page, total, pageCount } = use(toursPromise);
  const router = useRouter();
  const [isSearching, startSearch] = useTransition();

  // The search box text. It is only reset from the URL when the search there
  // changes to a term this box didn't ask for (Back, a link), so a navigation
  // that lands mid-typing never overwrites what's being typed.
  const [text, setText] = useState(search);
  const [requestedSearch, setRequestedSearch] = useState(search);
  const [prevSearch, setPrevSearch] = useState(search);
  if (search !== prevSearch) {
    setPrevSearch(search);
    if (search !== requestedSearch) {
      setText(search);
      setRequestedSearch(search);
    }
  }

  const searchTours = (term: string) => {
    setRequestedSearch(term);
    startSearch(() => router.replace(bookingsHref({ search: term }), { scroll: false }));
  };

  let empty = { title: BOOKINGS.NO_TOURS_TITLE, description: BOOKINGS.NO_TOURS_DESCRIPTION };
  if (page > 1) {
    empty = { title: TOURS.PAGE_EMPTY_TITLE, description: TOURS.PAGE_EMPTY_DESCRIPTION };
  } else if (search) {
    empty = {
      title: BOOKINGS.NO_TOUR_MATCHES_TITLE,
      description: BOOKINGS.NO_TOUR_MATCHES_DESCRIPTION,
    };
  }

  return (
    <div data-testid="BookingsContentTest" className={styles.content}>
      <div className={styles.toolbar}>
        {/* onSearch is debounced and trimmed, so the API is called once typing pauses */}
        <SearchInput
          placeholder={BOOKINGS.TOUR_SEARCH_PLACEHOLDER}
          value={text}
          onChange={setText}
          onSearch={searchTours}
          loading={isSearching}
        />
      </div>

      <div aria-busy={isSearching || undefined} className={clsx({ [styles.pending]: isSearching })}>
        <TourList
          tours={tours}
          total={total}
          renderCard={renderCard}
          emptyTitle={empty.title}
          emptyDescription={empty.description}
          pagination={
            <Pagination
              page={page}
              pageCount={Math.max(pageCount, 1)}
              getHref={(target) => bookingsHref({ page: target, search })}
            />
          }
        />
      </div>
    </div>
  );
}
