/**
 * The tours grid with a "Showing X of Y" footer, or an empty state when there
 * are no tours.
 *
 * The grid is pure CSS: it fits as many ~256px columns as the space allows,
 * so it reflows with the sidebar collapsing or expanding without any
 * JavaScript. Like TourCard it holds no state, so pass it the tours from a
 * Server Component; it only needs a Client Component parent for `onPublish`
 * and `onDelete`.
 *
 * @example
 * ```tsx
 * import TourList from '@/components/TourList'
 *
 * export default async function ToursPage() {
 *   const { data, total } = await tourService.getTours();
 *   return <TourList tours={data} total={total} />;
 * }
 * ```
 */

import type { ReactNode } from 'react';
import { Compass } from 'lucide-react';
import EmptyState from '../EmptyState';
import Typography from '../Typography';
import TourCard from '../TourCard';
import { TOURS } from '@/constants/strings';
import type { Tour } from '@/constants/types';
import styles from './TourList.module.scss';

/**
 * Define the props available for the TourList component.
 */
interface TourListProps<T extends Tour> {
  tours: T[];

  /**
   * All tours matching the current filters, when `tours` is only one page of them.
   *
   * @default tours.length
   */
  total?: number;

  /**
   * How many covers, from the first, to preload. They are the first row on
   * wide screens and the largest paint when the page loads.
   *
   * @default 4
   */
  preloadCount?: number;

  /**
   * Called with the tour when a draft card's Publish is clicked. Publish is
   * hidden without it. Keep it stable (useCallback) so unchanged cards
   * don't re-render.
   */
  onPublish?: (tour: Tour) => void;

  /**
   * Called with the tour when Delete is picked from a draft card's ⋮ menu.
   * Delete is left out without it. Keep it stable (useCallback) so unchanged
   * cards don't re-render.
   */
  onDelete?: (tour: Tour) => void;

  /**
   * Renders each tour in place of a TourCard, e.g. the bookings screen's
   * BookingTourCard. `preload` is true for the first `preloadCount` cards.
   * `onPublish` and `onDelete` only apply to the default TourCard.
   */
  renderCard?: (tour: T, preload: boolean) => ReactNode;

  /**
   * Heading of the empty state, e.g. a "no matches" message while filters are applied.
   *
   * @default "No tours yet"
   */
  emptyTitle?: string;

  /**
   * Text below the empty state heading.
   *
   * @default "Tours you create will show up here."
   */
  emptyDescription?: string;

  /**
   * Shown at the right of the footer, e.g. a Pagination.
   */
  pagination?: ReactNode;
}

export default function TourList<T extends Tour>({
  tours,
  total = tours.length,
  preloadCount = 4,
  onPublish,
  onDelete,
  renderCard,
  emptyTitle = TOURS.EMPTY_TITLE,
  emptyDescription = TOURS.EMPTY_DESCRIPTION,
  pagination,
}: TourListProps<T>) {
  return (
    <section data-testid="TourListTest" aria-label={TOURS.LIST_LABEL} className={styles.panel}>
      {tours.length > 0 ? (
        <ul className={styles.grid}>
          {tours.map((tour, index) => (
            <li key={tour.id}>
              {renderCard ? (
                renderCard(tour, index < preloadCount)
              ) : (
                <TourCard
                  tour={tour}
                  preload={index < preloadCount}
                  onPublish={onPublish}
                  onDelete={onDelete}
                />
              )}
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon={Compass} title={emptyTitle} description={emptyDescription} />
      )}

      <div className={styles.footer}>
        <Typography variant="body" className={styles.count}>
          {`${TOURS.SHOWING} ${tours.length} ${TOURS.OF} ${total}`}
        </Typography>
        {pagination}
      </div>
    </section>
  );
}
