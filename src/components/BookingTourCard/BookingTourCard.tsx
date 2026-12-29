/**
 * One tour on the bookings screen: the cover image (a tinted band when the tour
 * has none) with the departure date and an "N to confirm" pill when requests are waiting, then the title, destination
 * and countdown, the total seats / seats booked stats, a seats-filled bar,
 * and a full-width View bookings link to the tour's bookings screen.
 *
 * It holds no state and is memoized, so in a client list a parent re-render
 * (e.g. typing in the tour search) skips cards whose `tour` didn't change.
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
import Image from '../Image';
import { TOUR_COVER_SIZES } from '../TourCard/TourCard';
import Typography from '../Typography';
import { BOOKINGS } from '@/constants/strings';
import type { BookingTour } from '@/constants/types';
import { daysUntil, getDayAndMonth } from '@/utils/format';
import { tourBookingsHref } from '@/utils/tourBookingsQuery';
import styles from './BookingTourCard.module.scss';

/** Band colours behind the cover, picked by tour id so a tour keeps its colour across pages */
const TINTS = [styles.tintSage, styles.tintBlue, styles.tintRose, styles.tintSand];

/**
 * Define the props available for the BookingTourCard component.
 */
interface BookingTourCardProps {
  tour: BookingTour;

  /**
   * Preloads the cover image. Set it on the cards in the first row: their
   * covers are usually the largest thing on the page when it first paints.
   *
   * @default false
   */
  preload?: boolean;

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

function BookingTourCard({ tour, preload = false, className }: BookingTourCardProps) {
  const {
    id,
    title,
    destination,
    departureDate,
    capacity,
    bookedSeats,
    coverImageUrl,
    pendingCount = 0,
  } = tour;
  const date = getDayAndMonth(departureDate);
  const departure = countdown(daysUntil(departureDate));
  const filled = bookedSeats && capacity > 0 ? Math.min(bookedSeats / capacity, 1) : 0;

  const stats = [
    { label: BOOKINGS.TOTAL_SEATS, value: capacity },
    { label: BOOKINGS.SEATS_BOOKED, value: bookedSeats ?? BOOKINGS.NOT_AVAILABLE },
  ];

  return (
    <article data-testid="BookingTourCardTest" className={clsx(styles.card, className)}>
      <div className={clsx(styles.band, TINTS[id % TINTS.length])}>
        {/* Decorative: the title right below already names the tour */}
        {coverImageUrl && (
          <Image
            src={coverImageUrl}
            alt=""
            fill
            sizes={TOUR_COVER_SIZES}
            preload={preload}
            className={styles.cover}
          />
        )}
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

        {/* Decorative: the stats above give the same figures as text */}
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
