/**
 * The bookings screen: title and description above a grid of the agency's
 * published tours (BookingsContent), each with a View bookings link, and a
 * search box to find a tour by name or destination.
 *
 * Pass the page of tours as a promise the page started without awaiting it:
 * the header paints straight away and the grid streams in behind a skeleton
 * when the tours arrive. It holds no state, so it stays a Server Component; only
 * BookingsContent ships JavaScript for the search box.
 *
 * @example
 * ```tsx
 * import Bookings from '@/components/Bookings'
 *
 * export default function BookingsPage() {
 *   const tours = tourService.searchTours({ page: 1, status: 'published' });
 *   return <Bookings tours={tours} />;
 * }
 * ```
 */

import { Suspense } from 'react';
import Typography from '../Typography';
import BookingsContent from './BookingsContent';
import BookingsSkeleton from './BookingsSkeleton';
import { BOOKINGS } from '@/constants/strings';
import type { BookingTourPage } from '@/constants/types';
import styles from './Bookings.module.scss';

/**
 * Define the props available for the Bookings component.
 */
interface BookingsProps {
  /**
   * The page of tours to show, still loading. A rejection reaches the route's error boundary.
   */
  tours: Promise<BookingTourPage>;

  /**
   * The search term the tours were fetched with, from the URL.
   */
  search?: string;
}

export default function Bookings({ tours, search }: BookingsProps) {
  return (
    <div data-testid="BookingsTest" className={styles.page}>
      <header className={styles.heading}>
        <Typography variant="heading-1" tag="h1">
          {BOOKINGS.PAGE_TITLE}
        </Typography>
        <Typography variant="body-lg" className={styles.description}>
          {BOOKINGS.PAGE_DESCRIPTION}
        </Typography>
      </header>

      <Suspense fallback={<BookingsSkeleton />}>
        <BookingsContent toursPromise={tours} search={search} />
      </Suspense>
    </div>
  );
}
