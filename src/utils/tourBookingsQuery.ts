/**
 * A tour's bookings screen keeps its page and filters in the URL
 * (`/bookings/4?page=2&status=pending&q=sneha`), so they survive a refresh,
 * work with the back button and can be shared. These read and build those URLs.
 */

import { BOOKING_STATUS_LABEL, ROUTES } from '@/constants/strings';
import type { BookingStatus, TourBookingSearch } from '@/constants/types';

export interface TourBookingsQuery extends TourBookingSearch {
  /** 1-based */
  page: number;
}

type SearchParams = Record<string, string | string[] | undefined>;

/** Longer search terms are cut to this length */
const MAX_SEARCH_LENGTH = 100;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

const positiveInt = (value: string | undefined) => {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : undefined;
};

/** Reads the page and filters from a page's searchParams. Invalid values fall back to page 1 and no filter. */
export function parseTourBookingsQuery(searchParams: SearchParams): TourBookingsQuery {
  const status = first(searchParams.status);
  const search = first(searchParams.q)?.trim().slice(0, MAX_SEARCH_LENGTH);

  return {
    page: positiveInt(first(searchParams.page)) ?? 1,
    search: search || undefined,
    status:
      status && Object.hasOwn(BOOKING_STATUS_LABEL, status) ? (status as BookingStatus) : undefined,
  };
}

/** `(4, { page: 2, status: 'pending' })` -> `"/bookings/4?page=2&status=pending"`. Page 1 and unset filters are left out. */
export function tourBookingsHref(
  tourId: number,
  { page = 1, search, status }: Partial<TourBookingsQuery> = {},
): string {
  const query = new URLSearchParams();
  if (page > 1) query.set('page', String(page));
  if (status) query.set('status', status);
  if (search) query.set('q', search);

  const base = `${ROUTES.BOOKINGS}/${tourId}`;
  const qs = query.toString();
  return qs ? `${base}?${qs}` : base;
}
