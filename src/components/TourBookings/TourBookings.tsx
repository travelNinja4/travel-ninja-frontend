/**
 * One tour's bookings screen: the tour's name, destination and departure
 * date (TourBookingsHeader) above the search box and bookings table
 * (TourBookingsContent).
 *
 * Pass the page of bookings as a promise the page started without awaiting
 * it: a skeleton paints straight away and the header and table stream in when
 * it arrives. It holds no state, so it stays a Server
 * Component; only TourBookingsContent ships JavaScript for the search.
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
import TourBookingsContent from './TourBookingsContent';
import TourBookingsHeader, { TourBookingsHeaderSkeleton } from './TourBookingsHeader';
import TourBookingsSkeleton from './TourBookingsSkeleton';
import type { TourBookingPage } from '@/constants/types';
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
   * The search term the bookings were fetched with, from the URL.
   */
  search?: string;
}

export default function TourBookings({ tourId, bookings, search }: TourBookingsProps) {
  return (
    <div data-testid="TourBookingsTest" className={styles.page}>
      <Suspense fallback={<TourBookingsHeaderSkeleton />}>
        <TourBookingsHeader bookingsPromise={bookings} />
      </Suspense>

      <Suspense fallback={<TourBookingsSkeleton />}>
        <TourBookingsContent tourId={tourId} bookingsPromise={bookings} search={search} />
      </Suspense>
    </div>
  );
}
