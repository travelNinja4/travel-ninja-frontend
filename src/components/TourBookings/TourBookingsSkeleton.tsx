/**
 * Placeholder for the TourBookings component while the bookings load: the
 * toolbar and the table with placeholder rows, laid out like the loaded
 * screen so nothing jumps when the bookings arrive.
 */

import clsx from 'clsx';
import TourBookingTable from './TourBookingTable';
import { BOOKINGS } from '@/constants/strings';
import styles from './TourBookings.module.scss';

export default function TourBookingsSkeleton() {
  return (
    <div
      data-testid="TourBookingsSkeletonTest"
      role="status"
      aria-label={BOOKINGS.LOADING_BOOKINGS}
      className={styles.content}
    >
      <div className={styles.toolbar}>
        {Array.from({ length: 2 }, (_, index) => (
          <div key={index} className={clsx(styles.skeletonBlock, styles.skeletonField)} />
        ))}
      </div>
      <TourBookingTable bookings={[]} loading />
    </div>
  );
}
