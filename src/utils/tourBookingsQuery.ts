/**
 * A tour's bookings screen keeps its page and search in the URL
 * (`/bookings/4?page=2&q=sneha`), so they survive a refresh,
 * work with the back button and can be shared. These read and build those URLs.
 */

import { ROUTES } from '@/constants/strings';

export interface TourBookingsQuery {
  /** 1-based */
  page: number;
  search?: string;
}

type SearchParams = Record<string, string | string[] | undefined>;

/** Longer search terms are cut to this length */
const MAX_SEARCH_LENGTH = 100;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

const positiveInt = (value: string | undefined) => {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : undefined;
};

/** Reads the page and search from a page's searchParams. Invalid values fall back to page 1 and no search. */
export function parseTourBookingsQuery(searchParams: SearchParams): TourBookingsQuery {
  const search = first(searchParams.q)?.trim().slice(0, MAX_SEARCH_LENGTH);

  return {
    page: positiveInt(first(searchParams.page)) ?? 1,
    search: search || undefined,
  };
}

/** `(4, { page: 2, search: 'sneha' })` -> `"/bookings/4?page=2&q=sneha"`. Page 1 and an empty search are left out. */
export function tourBookingsHref(
  tourId: number,
  { page = 1, search }: Partial<TourBookingsQuery> = {},
): string {
  const query = new URLSearchParams();
  if (page > 1) query.set('page', String(page));
  if (search) query.set('q', search);

  const base = `${ROUTES.BOOKINGS}/${tourId}`;
  const qs = query.toString();
  return qs ? `${base}?${qs}` : base;
}
