/**
 * Placeholder for the Bookings component while the tours load: the tour
 * dropdown and a grid of card shapes, laid out like the loaded screen so
 * nothing jumps when the tours arrive.
 */

import clsx from 'clsx';
import BookingTourCardSkeleton from '../BookingTourCard/BookingTourCardSkeleton';
import { BOOKINGS } from '@/constants/strings';
import styles from './Bookings.module.scss';

const CARD_COUNT = 8;

export default function BookingsSkeleton() {
  return (
    <div
      data-testid="BookingsSkeletonTest"
      role="status"
      aria-label={BOOKINGS.LOADING}
      className={styles.content}
    >
      <div className={styles.toolbar}>
        <div className={clsx(styles.skeletonBlock, styles.skeletonField)} />
      </div>
      <div className={styles.skeletonPanel}>
        <div className={styles.skeletonGrid}>
          {Array.from({ length: CARD_COUNT }, (_, index) => (
            <BookingTourCardSkeleton key={index} />
          ))}
        </div>
      </div>
    </div>
  );
}
