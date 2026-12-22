/**
 * The tour details screen's header actions, kept apart so TourView stays a
 * Server Component:
 *
 *   draft                Delete · Edit tour · Publish
 *   published            Edit tour · View bookings
 *   ongoing / completed  View bookings
 *
 * Delete shows on drafts only, and only when the API allows it
 * (`editRules.canDelete`): live tours can't be deleted. Publish and Delete each ask for
 * confirmation first; a deleted tour sends the agency back to the tours list.
 *
 *   phone    the actions share a full-width row; Delete is an icon button
 *   tablet+  sized to their content, Delete with its label
 */
'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Pencil, Rocket, Trash2, Users } from 'lucide-react';
import { deleteTourAction } from '@/actions/tours';
import { useNotification } from '@/providers/NotificationProvider';
import AppLink from '../AppLink';
import ConfirmDialog from '../ConfirmDialog';
import PublishTourDialog from '../PublishTourDialog';
import { NOTIFICATION_TYPES, ROUTES, STRINGS, TOURS, TOUR_VIEW } from '@/constants/strings';
import type { TourDetails } from '@/constants/types';
import { canEditTour } from '@/utils/tourForm';
import styles from './TourView.module.scss';

/**
 * Define the props available for the TourActions component.
 */
interface TourActionsProps {
  tour: Pick<TourDetails, 'id' | 'title' | 'status'>;

  /**
   * Shows Delete on a draft. From the tour's `editRules.canDelete`.
   *
   * @default false
   */
  canDelete?: boolean;
}

export default function TourActions({ tour, canDelete = false }: TourActionsProps) {
  const { id, title, status } = tour;
  const isDraft = status === 'draft';
  const router = useRouter();
  const { showNotification } = useNotification();
  const [isDeleting, startDelete] = useTransition();
  const [confirming, setConfirming] = useState<'publish' | 'delete' | null>(null);
  const close = () => setConfirming(null);

  const deleteTour = () => {
    startDelete(async () => {
      const result = await deleteTourAction(id);
      if (!result.success) {
        close();
        result.errors.forEach((message) =>
          showNotification(STRINGS.ERROR, message, NOTIFICATION_TYPES.ERROR),
        );
        return;
      }
      showNotification(TOURS.DELETED, title, NOTIFICATION_TYPES.SUCCESS);
      // This page no longer exists, so leave it out of the history; the list loads fresh
      router.replace(ROUTES.TOURS);
    });
  };

  return (
    <div className={styles.actions}>
      {isDraft && canDelete && (
        <button
          type="button"
          aria-label={TOURS.DELETE_CONFIRM}
          title={TOURS.DELETE_CONFIRM}
          className={styles.deleteAction}
          onClick={() => setConfirming('delete')}
        >
          <Trash2 size={18} strokeWidth={1.75} aria-hidden="true" />
          <span className={styles.deleteLabel}>{TOURS.DELETE}</span>
        </button>
      )}

      {canEditTour(status) && (
        <AppLink href={`${ROUTES.TOURS}/${id}/edit`} className={styles.secondaryAction}>
          <Pencil size={18} strokeWidth={1.75} aria-hidden="true" />
          {TOUR_VIEW.EDIT}
        </AppLink>
      )}

      {isDraft ? (
        <button
          type="button"
          className={styles.primaryAction}
          onClick={() => setConfirming('publish')}
        >
          <Rocket size={18} strokeWidth={1.75} aria-hidden="true" />
          {TOURS.PUBLISH}
        </button>
      ) : (
        // A draft never has bookings: a tour can only go back to draft without any
        <AppLink href={`${ROUTES.BOOKINGS}/${id}`} className={styles.primaryAction}>
          <Users size={18} strokeWidth={1.75} aria-hidden="true" />
          {TOUR_VIEW.VIEW_BOOKINGS}
        </AppLink>
      )}

      <PublishTourDialog tour={confirming === 'publish' ? tour : null} onClose={close} />

      <ConfirmDialog
        open={confirming === 'delete'}
        tone="danger"
        icon={Trash2}
        title={TOURS.DELETE_TITLE}
        description={
          <>
            <strong>{title}</strong> {TOURS.DELETE_DESCRIPTION}
          </>
        }
        confirmLabel={TOURS.DELETE_CONFIRM}
        loading={isDeleting}
        onConfirm={deleteTour}
        onCancel={close}
      />
    </div>
  );
}
