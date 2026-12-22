/**
 * The bookings toolbar (search and status filter) above one page of a tour's
 * bookings table, with pagination in its footer.
 *
 * It reads the page from a promise the page started, so it must render inside
 * a Suspense boundary (TourBookings provides one).
 *
 * - Search, status and page live in the URL and are applied by the API, so
 *   only one page of bookings is ever loaded. Any change goes back to page 1.
 * - Navigations are transitions: the current page stays on screen (dimmed)
 *   while the next one loads, so the skeleton only shows on first load, and a
 *   newer navigation replaces an older one still in flight.
 * - The status dropdown shows the chosen status straight away (optimistic) and
 *   adds a history entry; searches replace the current entry, so Back doesn't
 *   step through every term typed.
 */
'use client';

import { use, useState, useOptimistic, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import clsx from 'clsx';
import Dropdown from '../Dropdown';
import type { DropdownOption } from '../Dropdown/Dropdown';
import SearchInput from '../SearchInput';
import TourBookingTable from './TourBookingTable';
import { BOOKING_STATUS_LABEL, BOOKINGS } from '@/constants/strings';
import type { BookingStatus, TourBookingPage, TourBookingSearch } from '@/constants/types';
import { tourBookingsHref } from '@/utils/tourBookingsQuery';
import styles from './TourBookings.module.scss';

/** Value of the "All statuses" option */
const ALL = '';

type StatusOption = BookingStatus | typeof ALL;

// Fixed list, so built once
const STATUS_OPTIONS: DropdownOption<StatusOption>[] = [
  { value: ALL, label: BOOKINGS.ALL_STATUSES },
  ...(Object.entries(BOOKING_STATUS_LABEL) as [BookingStatus, string][]).map(([value, label]) => ({
    value,
    label,
  })),
];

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
   * The search and status from the URL, applied by the API.
   */
  filters?: TourBookingSearch;
}

export default function TourBookingsContent({
  tourId,
  bookingsPromise,
  filters = {},
}: TourBookingsContentProps) {
  const { bookings, page, total, pageCount } = use(bookingsPromise);
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isSearching, startSearch] = useTransition();
  // Shows the chosen status straight away, while its bookings load
  const [selected, setSelected] = useOptimistic(filters);

  // The search box text. It is only reset from the URL when the search there
  // changes to a term this box didn't ask for (Back, a link), so a navigation
  // that lands mid-typing never overwrites what's being typed.
  const urlSearch = filters.search ?? '';
  const [text, setText] = useState(urlSearch);
  const [requestedSearch, setRequestedSearch] = useState(urlSearch);
  const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch);
  if (urlSearch !== prevUrlSearch) {
    setPrevUrlSearch(urlSearch);
    if (urlSearch !== requestedSearch) {
      setText(urlSearch);
      setRequestedSearch(urlSearch);
    }
  }

  // Builds on the optimistic filters, so a change made while another is
  // loading keeps it. Leaving out `page` goes back to page 1.
  const changeStatus = (status: StatusOption) => {
    startTransition(() => {
      const next = { ...selected, status: status || undefined };
      setSelected(next);
      router.push(tourBookingsHref(tourId, next), { scroll: false });
    });
  };

  const search = (term: string) => {
    setRequestedSearch(term);
    startSearch(() => {
      const next = { ...selected, search: term || undefined };
      setSelected(next);
      router.replace(tourBookingsHref(tourId, next), { scroll: false });
    });
  };

  let empty: { title?: string; description?: string } = {};
  if (bookings.length === 0 && page > 1) {
    empty = { title: BOOKINGS.PAGE_EMPTY_TITLE, description: BOOKINGS.PAGE_EMPTY_DESCRIPTION };
  } else if (filters.search || filters.status) {
    empty = { title: BOOKINGS.NO_MATCHES_TITLE, description: BOOKINGS.NO_MATCHES_DESCRIPTION };
  }

  const isBusy = isPending || isSearching;

  return (
    <div data-testid="TourBookingsContentTest" className={styles.content}>
      <div className={styles.toolbar}>
        {/* onSearch is debounced and trimmed, so the API is called once typing pauses */}
        <SearchInput
          value={text}
          onChange={setText}
          onSearch={search}
          loading={isSearching}
          placeholder={BOOKINGS.SEARCH_PLACEHOLDER}
        />
        <Dropdown
          aria-label={BOOKINGS.STATUS_FILTER}
          options={STATUS_OPTIONS}
          fieldClassName={styles.filter}
          value={selected.status ?? ALL}
          onChange={changeStatus}
        />
      </div>

      <div aria-busy={isBusy || undefined} className={clsx({ [styles.pending]: isBusy })}>
        <TourBookingTable
          bookings={bookings}
          total={total}
          emptyTitle={empty.title}
          emptyDescription={empty.description}
          pagination={{
            page,
            pageCount,
            getHref: (target) => tourBookingsHref(tourId, { ...filters, page: target }),
          }}
        />
      </div>
    </div>
  );
}
