/**
 * Header of a tour's bookings screen: the tour's name as the page title, with
 * its destination and departure date below.
 *
 * It reads the tour from the same promise as the bookings table, so it costs
 * no extra request and must render inside a Suspense boundary (TourBookings
 * provides one, with TourBookingsHeaderSkeleton as its fallback).
 */

import { use } from 'react';
import { CalendarDays, MapPin } from 'lucide-react';
import clsx from 'clsx';
import Typography from '../Typography';
import { BOOKINGS } from '@/constants/strings';
import type { TourBookingPage } from '@/constants/types';
import { formatDate } from '@/utils/format';
import styles from './TourBookings.module.scss';

/**
 * Define the props available for the TourBookingsHeader component.
 */
interface TourBookingsHeaderProps {
  /**
   * The page of bookings, which carries the tour. Suspends until it resolves;
   * a rejection reaches the nearest error boundary.
   */
  bookingsPromise: Promise<TourBookingPage>;
}

export default function TourBookingsHeader({ bookingsPromise }: TourBookingsHeaderProps) {
  const { title, destination, departureDate } = use(bookingsPromise).tour;

  return (
    <header className={styles.heading}>
      <Typography variant="heading-1" tag="h1" className={styles.title}>
        {title}
      </Typography>
      <div className={styles.meta}>
        <Typography variant="body-lg" tag="span" className={styles.metaItem}>
          <MapPin size={18} strokeWidth={1.75} aria-hidden="true" />
          {destination}
        </Typography>
        {departureDate && (
          <Typography variant="body-lg" tag="span" className={styles.metaItem}>
            <CalendarDays size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>
              {BOOKINGS.DEPARTS} <time dateTime={departureDate}>{formatDate(departureDate)}</time>
            </span>
          </Typography>
        )}
      </div>
    </header>
  );
}

/** A line of blank text, so each bar is exactly one line of that type style tall */
const BLANK = '\u00A0';

/** Same lines as the loaded header. Hidden from screen readers: the table's skeleton announces loading. */
export function TourBookingsHeaderSkeleton() {
  return (
    <div aria-hidden="true" className={styles.heading}>
      <Typography
        variant="heading-1"
        tag="div"
        className={clsx(styles.skeletonBlock, styles.skeletonTitle)}
      >
        {BLANK}
      </Typography>
      <Typography
        variant="body-lg"
        tag="div"
        className={clsx(styles.skeletonBlock, styles.skeletonMeta)}
      >
        {BLANK}
      </Typography>
    </div>
  );
}
