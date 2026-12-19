/**
 * The tour dropdown above one page of the tours grid, each card ending in a
 * View bookings link, with pagination in the grid's footer.
 *
 * It reads the page from a promise the page started, so it must render inside
 * a Suspense boundary (Bookings provides one).
 *
 * - The dropdown lists the tours on this page and narrows the grid to the one
 *   chosen, on the client, so picking a tour costs no request.
 * - Each card's View bookings opens that tour's bookings screen.
 */
'use client';

import { use, useMemo, useState } from 'react';
import Dropdown from '../Dropdown';
import type { DropdownOption } from '../Dropdown/Dropdown';
import BookingTourCard from '../BookingTourCard';
import Pagination from '../Pagination';
import TourList from '../TourList';
import { BOOKINGS, ROUTES } from '@/constants/strings';
import type { BookingTour, BookingTourPage } from '@/constants/types';
import styles from './Bookings.module.scss';

/** Value of the "All tours" option */
const ALL = '';

type TourOption = BookingTour['id'] | typeof ALL;

/** `2` -> `"/bookings?page=2"`, page 1 -> `"/bookings"` */
const bookingsHref = (page: number) =>
  page > 1 ? `${ROUTES.BOOKINGS}?page=${page}` : ROUTES.BOOKINGS;

const renderCard = (tour: BookingTour) => <BookingTourCard tour={tour} />;

/**
 * Define the props available for the BookingsContent component.
 */
interface BookingsContentProps {
  /**
   * The page of tours to show. Suspends until the promise resolves; a
   * rejection reaches the nearest error boundary.
   */
  toursPromise: Promise<BookingTourPage>;
}

export default function BookingsContent({ toursPromise }: BookingsContentProps) {
  const { tours, page, total, pageCount } = use(toursPromise);
  const [selectedTourId, setSelectedTourId] = useState<TourOption>(ALL);

  const tourOptions = useMemo<DropdownOption<TourOption>[]>(
    () => [
      { value: ALL, label: BOOKINGS.ALL_TOURS },
      ...tours.map(({ id, title }) => ({ value: id, label: title })),
    ],
    [tours],
  );

  const visibleTours = useMemo(
    () => (selectedTourId === ALL ? tours : tours.filter(({ id }) => id === selectedTourId)),
    [tours, selectedTourId],
  );

  return (
    <div data-testid="BookingsContentTest" className={styles.content}>
      <div className={styles.toolbar}>
        <Dropdown
          aria-label={BOOKINGS.TOUR_FILTER}
          options={tourOptions}
          fieldClassName={styles.filter}
          value={selectedTourId}
          onChange={setSelectedTourId}
        />
      </div>

      <TourList
        tours={visibleTours}
        total={selectedTourId === ALL ? total : visibleTours.length}
        renderCard={renderCard}
        pagination={
          <Pagination page={page} pageCount={Math.max(pageCount, 1)} getHref={bookingsHref} />
        }
      />
    </div>
  );
}
