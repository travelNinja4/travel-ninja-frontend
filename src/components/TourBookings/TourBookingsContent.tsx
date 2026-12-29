/**
 * The bookings search above one page of a tour's
 * bookings table, with pagination in its footer.
 *
 * It reads the page from a promise the page started, so it must render inside
 * a Suspense boundary (TourBookings provides one).
 *
 * - The search and page live in the URL and are applied by the API, so only
 *   one page of bookings is ever loaded. A new search goes back to page 1.
 * - Searches are transitions: the current page stays on screen (dimmed) while
 *   the matches load, and a newer search replaces an older one still in flight.
 * - Searches replace the current history entry, so Back doesn't step through
 *   every term typed.
 */
'use client';

import { use, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import clsx from 'clsx';
import SearchInput from '../SearchInput';
import TourBookingTable from './TourBookingTable';
import { BOOKINGS } from '@/constants/strings';
import type { TourBookingPage } from '@/constants/types';
import { tourBookingsHref } from '@/utils/tourBookingsQuery';
import styles from './TourBookings.module.scss';

/**
 * Define the props available for the TourBookingsContent component.
 */
interface TourBookingsContentProps {
  /**
   * The tour whose bookings are shown, for the page URLs.
   */
  tourId: number;

  /**
   * The page of bookings to show. Suspends until the promise resolves; a
   * rejection reaches the nearest error boundary.
   */
  bookingsPromise: Promise<TourBookingPage>;

  /**
   * The search term from the URL, applied by the API.
   */
  search?: string;
}

export default function TourBookingsContent({
  tourId,
  bookingsPromise,
  search = '',
}: TourBookingsContentProps) {
  const { bookings, page, total, pageCount } = use(bookingsPromise);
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

  const searchBookings = (term: string) => {
    setRequestedSearch(term);
    startSearch(() =>
      router.replace(tourBookingsHref(tourId, { search: term }), { scroll: false }),
    );
  };

  let empty: { title?: string; description?: string } = {};
  if (bookings.length === 0 && page > 1) {
    empty = { title: BOOKINGS.PAGE_EMPTY_TITLE, description: BOOKINGS.PAGE_EMPTY_DESCRIPTION };
  } else if (search) {
    empty = { title: BOOKINGS.NO_MATCHES_TITLE, description: BOOKINGS.NO_MATCHES_DESCRIPTION };
  }

  return (
    <div data-testid="TourBookingsContentTest" className={styles.content}>
      <div className={styles.toolbar}>
        {/* onSearch is debounced and trimmed, so the API is called once typing pauses */}
        <SearchInput
          value={text}
          onChange={setText}
          onSearch={searchBookings}
          loading={isSearching}
          placeholder={BOOKINGS.SEARCH_PLACEHOLDER}
        />
      </div>

      <div aria-busy={isSearching || undefined} className={clsx({ [styles.pending]: isSearching })}>
        <TourBookingTable
          bookings={bookings}
          total={total}
          emptyTitle={empty.title}
          emptyDescription={empty.description}
          pagination={{
            page,
            pageCount,
            getHref: (target) => tourBookingsHref(tourId, { page: target, search }),
          }}
        />
      </div>
    </div>
  );
}
