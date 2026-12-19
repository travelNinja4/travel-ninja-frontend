/**
 * One tour's bookings screen: title and description above the toolbar and
 * bookings table (TourBookingsContent).
 *
 * Pass the page of bookings as a promise the page started without awaiting
 * it: the header paints straight away and the table streams in behind a
 * skeleton when the bookings arrive. It holds no state, so it stays a Server
 * Component; only TourBookingsContent ships JavaScript for the search and filter.
 *
 * @example
 * ```tsx
 * import TourBookings from '@/components/TourBookings'
 *
 * export default function TourBookingsPage() {
 *   const bookings = bookingService.searchTourBookings({ tourId: 4, page: 1 });
 *   return <TourBookings tourId={4} bookings={bookings} />;
 * }
 * ```
 */

import { Suspense } from 'react';
import Typography from '../Typography';
import TourBookingsContent from './TourBookingsContent';
import TourBookingsSkeleton from './TourBookingsSkeleton';
import { BOOKINGS } from '@/constants/strings';
import type { TourBookingPage, TourBookingSearch } from '@/constants/types';
import styles from './TourBookings.module.scss';

/**
 * Define the props available for the TourBookings component.
 */
interface TourBookingsProps {
  /**
   * The tour whose bookings are shown, for the page URLs.
   */
  tourId: number;

  /**
   * The page of bookings to show, still loading. A rejection reaches the route's error boundary.
   */
  bookings: Promise<TourBookingPage>;

  /**
   * The search and status the bookings were fetched with, from the URL.
   */
  filters?: TourBookingSearch;
}

export default function TourBookings({ tourId, bookings, filters }: TourBookingsProps) {
  return (
    <div data-testid="TourBookingsTest" className={styles.page}>
      <header className={styles.heading}>
        <Typography variant="heading-1" tag="h1">
          {BOOKINGS.PAGE_TITLE}
        </Typography>
        <Typography variant="body-lg" className={styles.description}>
          {BOOKINGS.TOUR_PAGE_DESCRIPTION}
        </Typography>
      </header>

      <Suspense fallback={<TourBookingsSkeleton />}>
        <TourBookingsContent tourId={tourId} bookingsPromise={bookings} filters={filters} />
      </Suspense>
    </div>
  );
}
