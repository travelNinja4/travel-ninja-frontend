/**
 * Placeholder for the TourForm while the tour it starts from loads (the duplicate tour screen).
 * It reuses the form's own page, layout and card classes and PageHeader's, so it reflows like
 * the loaded form:
 *
 *   phone / tablet  header, then Schedule & pricing above the main cards, buttons sharing a row
 *   desktop+        main cards on the left, Schedule & pricing on the right
 *
 * @example
 * ```tsx
 * <Suspense fallback={<TourFormSkeleton />}>
 *   <DuplicateTourContent tourId={tourId} />
 * </Suspense>
 * ```
 */

import clsx from 'clsx';
import { TOUR_FORM } from '@/constants/strings';
import header from '../PageHeader/PageHeader.module.scss';
import styles from './TourForm.module.scss';
import skeleton from './TourFormSkeleton.module.scss';

/** Basics, Cover & gallery, Itinerary and Inclusions & policy, by their number of field rows */
const MAIN_CARDS = [4, 2, 3, 3];
const SCHEDULE_ROWS = 6;

function SkeletonCard({ rows }: { rows: number }) {
  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={clsx(skeleton.block, skeleton.cardTitle)} />
      </div>
      <div className={clsx(styles.cardBody, skeleton.body)}>
        {Array.from({ length: rows }, (_, index) => (
          <div key={index} className={skeleton.field}>
            <div className={clsx(skeleton.block, skeleton.label)} />
            <div className={clsx(skeleton.block, skeleton.input)} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function TourFormSkeleton() {
  return (
    <div
      data-testid="TourFormSkeletonTest"
      role="status"
      aria-label={TOUR_FORM.LOADING}
      className={styles.page}
    >
      <div className={header.header}>
        <div className={header.heading}>
          <div className={clsx(skeleton.block, skeleton.title)} />
          <div className={clsx(skeleton.block, skeleton.description)} />
        </div>
        <div className={header.actions}>
          <div className={clsx(skeleton.block, skeleton.button)} />
          <div className={clsx(skeleton.block, skeleton.button)} />
        </div>
      </div>

      <div className={styles.layout}>
        <div className={styles.main}>
          {MAIN_CARDS.map((rows, index) => (
            <SkeletonCard key={index} rows={rows} />
          ))}
        </div>
        <div className={styles.aside}>
          <SkeletonCard rows={SCHEDULE_ROWS} />
        </div>
      </div>
    </div>
  );
}
