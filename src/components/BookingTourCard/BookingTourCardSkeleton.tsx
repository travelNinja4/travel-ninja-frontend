/**
 * Placeholder for a BookingTourCard while the tours load. It reuses the card's
 * own classes and type styles, and each bar is a line of blank text, so it
 * takes the card's size at every width.
 *
 * @example
 * ```tsx
 * import BookingTourCardSkeleton from '@/components/BookingTourCard/BookingTourCardSkeleton'
 *
 * export default function LoadingCard() {
 *   return <BookingTourCardSkeleton />;
 * }
 * ```
 */

import clsx from 'clsx';
import Typography from '../Typography';
import styles from './BookingTourCard.module.scss';
import skeleton from './BookingTourCardSkeleton.module.scss';

/** A line of blank text, so the bar is exactly one line of that type style tall */
const BLANK = ' ';

const STAT_COUNT = 3;

export default function BookingTourCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      data-testid="BookingTourCardSkeletonTest"
      aria-hidden="true"
      className={clsx(styles.card, className)}
    >
      <div className={clsx(styles.band, skeleton.band)}>
        <div className={clsx(styles.date, skeleton.date)} />
      </div>

      <div className={styles.body}>
        <Typography variant="heading-3" tag="div" className={clsx(styles.title, skeleton.bar)}>
          {BLANK}
        </Typography>
        <Typography
          variant="body"
          className={clsx(styles.destination, skeleton.bar, skeleton.destination)}
        >
          {BLANK}
        </Typography>

        <div className={styles.stats}>
          {Array.from({ length: STAT_COUNT }, (_, index) => (
            <div key={index}>
              <Typography
                variant="body-sm"
                tag="div"
                className={clsx(styles.statLabel, skeleton.bar, skeleton.statLabel)}
              >
                {BLANK}
              </Typography>
              <Typography
                variant="title-md"
                tag="div"
                className={clsx(styles.statValue, skeleton.bar, skeleton.statValue)}
              >
                {BLANK}
              </Typography>
            </div>
          ))}
        </div>

        <div className={clsx(styles.track, skeleton.pulse)} />
      </div>

      <div className={styles.footer}>
        <span className={clsx(styles.viewBookings, skeleton.action)}>{BLANK}</span>
      </div>
    </div>
  );
}
