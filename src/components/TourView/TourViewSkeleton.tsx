/**
 * Placeholder for the TourView component while the tour loads: header, cover,
 * summary and cards laid out like the loaded screen, so nothing jumps when the
 * tour arrives.
 */

import clsx from 'clsx';
import { TOUR_VIEW } from '@/constants/strings';
import styles from './TourView.module.scss';

function SkeletonCard({ lines }: { lines: number }) {
  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={clsx(styles.skeletonBlock, styles.skeletonLine)} />
      </div>
      <div className={styles.cardBody}>
        {Array.from({ length: lines }, (_, index) => (
          <div key={index} className={clsx(styles.skeletonBlock, styles.skeletonText)} />
        ))}
      </div>
    </div>
  );
}

export default function TourViewSkeleton() {
  return (
    <div
      data-testid="TourViewSkeletonTest"
      role="status"
      aria-label={TOUR_VIEW.LOADING}
      className={styles.page}
    >
      <div className={styles.heading}>
        <div className={clsx(styles.skeletonBlock, styles.skeletonTitle)} />
        <div className={clsx(styles.skeletonBlock, styles.skeletonLine)} />
      </div>
      <div className={clsx(styles.cover, styles.skeletonBlock)} />
      <div className={styles.layout}>
        <div className={styles.main}>
          <SkeletonCard lines={3} />
          <SkeletonCard lines={5} />
        </div>
        <div className={styles.aside}>
          <SkeletonCard lines={6} />
        </div>
      </div>
    </div>
  );
}
