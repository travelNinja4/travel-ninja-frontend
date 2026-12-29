/**
 * Server-only calls to the backend /agency/tours/{id}/bookings endpoints, fetched in Server Components and passed
 * down as props. The access token cookie is forwarded by the http client.
 */

import 'server-only';
import { http } from './http';
import type { BookingsTour, TourBooking, TourBookingPage } from '@/constants/types';

/** Bookings shown per page on a tour's bookings screen */
export const TOUR_BOOKINGS_PAGE_SIZE = 10;

interface SearchTourBookingsParams {
  tourId: number;
  /** Matches the reference or any traveler's name, case-insensitive */
  search?: string;
  /** 1-based */
  page: number;
  /** 1–100 */
  pageSize?: number;
}

export const bookingService = {
  /**
   * One of the signed-in agency's tours with one page of its bookings, most recent first:
   * paid ones, and cancelled ones kept as history. Searching and paging happen in the API. Throws
   * an ApiError with status 404 when the tour doesn't exist or belongs to another agency. Not
   * cached: it changes with every booking.
   */
  async searchTourBookings({
    tourId,
    page,
    pageSize = TOUR_BOOKINGS_PAGE_SIZE,
    search,
  }: SearchTourBookingsParams): Promise<TourBookingPage> {
    // An empty search is left out of the body (JSON.stringify drops undefined)
    const res = await http.post<{
      data: { tour: BookingsTour; bookings: TourBooking[]; total: number };
    }>(`/agency/tours/${tourId}/bookings/search`, {
      search: search || undefined,
      limit: pageSize,
      offset: (page - 1) * pageSize,
    });
    const { tour, bookings, total } = res.data;
    return {
      tour,
      bookings,
      page,
      total,
      pageCount: Math.ceil(total / pageSize),
    };
  },
};
