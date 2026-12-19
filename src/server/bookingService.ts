/**
 * Server-only calls to the backend /bookings endpoints, fetched in Server Components and passed
 * down as props. The access token cookie is forwarded by the http client.
 */

import 'server-only';
import { http } from './http';
import type { TourBooking, TourBookingPage, TourBookingSearch } from '@/constants/types';

/** Bookings shown per page on a tour's bookings screen */
export const TOUR_BOOKINGS_PAGE_SIZE = 10;

interface SearchTourBookingsParams extends TourBookingSearch {
  tourId: number;
  /** 1-based */
  page: number;
  /** 1–100 */
  pageSize?: number;
}

export const bookingService = {
  /**
   * One page of the bookings on one of the signed-in agency's tours, most recent first.
   * Searching, filtering and paging all happen in the API. Not cached: it changes with every
   * booking.
   */
  async searchTourBookings({
    tourId,
    page,
    pageSize = TOUR_BOOKINGS_PAGE_SIZE,
    search,
    status,
  }: SearchTourBookingsParams): Promise<TourBookingPage> {
    // Unset filters are left out of the body (JSON.stringify drops undefined)
    const res = await http.post<{ data: { bookings: TourBooking[]; total: number } }>(
      '/bookings/search',
      {
        tourId,
        search: search || undefined,
        status,
        limit: pageSize,
        offset: (page - 1) * pageSize,
      },
    );
    const total = res?.data?.total ?? 0;
    return {
      bookings: res?.data?.bookings ?? [],
      page,
      total,
      pageCount: Math.ceil(total / pageSize),
    };
  },
};
