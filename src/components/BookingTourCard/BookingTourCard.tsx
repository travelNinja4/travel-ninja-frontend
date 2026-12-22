/**
 * One tour on the bookings screen: a tinted band with the departure date and
 * an "N to confirm" pill when requests are waiting, then the title, destination
 * and countdown, the bookings / seats / collected stats, a seats-filled bar,
 * and a full-width View bookings link to the tour's bookings screen.
 *
 * It holds no state and is memoized, so in a client list a parent re-render
 * (e.g. changing the tour dropdown) skips cards whose `tour` didn't change.
 *
 * @example
 * ```tsx
 * import BookingTourCard from '@/components/BookingTourCard'
 *
 * export default function TourBookings({ tour }) {
 *   return <BookingTourCard tour={tour} />;
 * }
 * ```
 */

import { memo } from 'react';
import clsx from 'clsx';
import AppLink from '../AppLink';
import Typography from '../Typography';
import { BOOKINGS } from '@/constants/strings';
import type { BookingTour } from '@/constants/types';
import { daysUntil, formatCurrency, getDayAndMonth } from '@/utils/format';
import { tourBookingsHref } from '@/utils/tourBookingsQuery';
import styles from './BookingTourCard.module.scss';

/** Band colours, picked by tour id so a tour keeps its colour across pages */
const TINTS = [styles.tintSage, styles.tintBlue, styles.tintRose, styles.tintSand];

/**
 * Define the props available for the BookingTourCard component.
 */
interface BookingTourCardProps {
  tour: BookingTour;

  className?: string;
}

/** `-3` -> `"departed"`, `0` -> `"departs today"`, `1` -> `"tomorrow"`, `29` -> `"in 29 days"` */
const countdown = (days: number) => {
  if (Number.isNaN(days)) return null;
  if (days < 0) return BOOKINGS.DEPARTED;
  if (days === 0) return BOOKINGS.DEPARTS_TODAY;
  if (days === 1) return BOOKINGS.TOMORROW;
  return `${BOOKINGS.IN} ${days} ${BOOKINGS.DAYS}`;
};

function BookingTourCard({ tour, className }: BookingTourCardProps) {
  const {
    id,
    title,
    destination,
    departureDate,
    capacity,
    bookedSeats,
    bookingCount,
    collected,
    pendingCount = 0,
  } = tour;
  const date = getDayAndMonth(departureDate);
  const departure = countdown(daysUntil(departureDate));
  const hasSeats = bookedSeats !== undefined;
  const filled = hasSeats && capacity > 0 ? Math.min(bookedSeats / capacity, 1) : 0;

  const stats = [
    { label: BOOKINGS.BOOKINGS, value: bookingCount ?? BOOKINGS.NOT_AVAILABLE },
    {
      label: BOOKINGS.SEATS,
      value: hasSeats ? `${bookedSeats}/${capacity}` : BOOKINGS.NOT_AVAILABLE,
    },
    {
      label: BOOKINGS.COLLECTED,
      value: collected !== undefined ? formatCurrency(collected) : BOOKINGS.NOT_AVAILABLE,
    },
  ];

  return (
    <article data-testid="BookingTourCardTest" className={clsx(styles.card, className)}>
      <div className={clsx(styles.band, TINTS[id % TINTS.length])}>
        {date && (
          <time dateTime={departureDate} className={styles.date}>
            <span className={styles.day}>{date.day}</span>
            <span className={styles.month}>{date.month}</span>
          </time>
        )}
        {pendingCount > 0 && (
          <Typography variant="caption-medium" className={styles.pending}>
            {`${pendingCount} ${BOOKINGS.TO_CONFIRM}`}
          </Typography>
        )}
      </div>

      <div className={styles.body}>
        <Typography variant="heading-3" tag="h3" truncation="lineClamp-2" className={styles.title}>
          {title}
        </Typography>
        <Typography variant="body" className={styles.destination}>
          {destination}
          {/* Counted from the viewer's clock, which can be a day off the server's around midnight */}
          {departure && <span suppressHydrationWarning>{` · ${departure}`}</span>}
        </Typography>

        <dl className={styles.stats}>
          {stats.map(({ label, value }) => (
            <div key={label}>
              <Typography variant="body-sm" tag="dt" className={styles.statLabel}>
                {label}
              </Typography>
              <Typography variant="title-md" tag="dd" className={styles.statValue}>
                {value}
              </Typography>
            </div>
          ))}
        </dl>

        {/* Decorative: the Seats stat above gives the same figure as text */}
        <div aria-hidden="true" className={styles.track}>
          <div
            className={clsx(styles.fill, { [styles.full]: filled === 1 })}
            style={{ width: `${filled * 100}%` }}
          />
        </div>
      </div>

      <div className={styles.footer}>
        {/* The tour name is part of the accessible name, so a list of them stays distinguishable */}
        <AppLink
          href={tourBookingsHref(id)}
          aria-label={`${BOOKINGS.VIEW_BOOKINGS} ${title}`}
          className={styles.viewBookings}
        >
          {BOOKINGS.VIEW_BOOKINGS}
        </AppLink>
      </div>
    </article>
  );
}

export default memo(BookingTourCard);
