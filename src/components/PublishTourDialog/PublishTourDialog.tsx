/**
 * Asks the agency to confirm publishing a draft, then publishes it through the
 * `publishTourAction` server action. Shared by the tours list (a card's Publish)
 * and the tour details screen.
 *
 * The action refreshes the current page in the same response, so the tour
 * comes back with its new status. On success the dialog closes and a toast
 * names the tour; on failure it closes and shows the API's errors (e.g. a
 * draft with no departure or return date can't go live).
 *
 * @example
 * ```tsx
 * const [tourToPublish, setTourToPublish] = useState<Tour | null>(null);
 *
 * <PublishTourDialog tour={tourToPublish} onClose={() => setTourToPublish(null)} />
 * ```
 */
'use client';

import { useTransition } from 'react';
import { Rocket } from 'lucide-react';
import { publishTourAction } from '@/actions/tours';
import { useNotification } from '@/providers/NotificationProvider';
import ConfirmDialog from '../ConfirmDialog';
import { NOTIFICATION_TYPES, STRINGS, TOURS } from '@/constants/strings';
import type { Tour } from '@/constants/types';

/**
 * Define the props available for the PublishTourDialog component.
 */
export interface PublishTourDialogProps {
  /**
   * The draft to publish. The dialog is open while it is set.
   */
  tour: Pick<Tour, 'id' | 'title'> | null;

  /**
   * Called on Cancel, and once the publish settles, either way.
   */
  onClose: () => void;
}

export default function PublishTourDialog({ tour, onClose }: PublishTourDialogProps) {
  const [isPublishing, startPublish] = useTransition();
  const { showNotification } = useNotification();

  const publish = (target: Pick<Tour, 'id' | 'title'>) => {
    startPublish(async () => {
      const result = await publishTourAction(target.id);
      onClose();
      if (!result.success) {
        result.errors.forEach((message) =>
          showNotification(STRINGS.ERROR, message, NOTIFICATION_TYPES.ERROR),
        );
        return;
      }
      showNotification(TOURS.PUBLISHED, target.title, NOTIFICATION_TYPES.SUCCESS);
    });
  };

  return (
    <ConfirmDialog
      open={tour !== null}
      tone="success"
      icon={Rocket}
      title={TOURS.PUBLISH_TITLE}
      description={
        tour && (
          <>
            <strong>{tour.title}</strong> {TOURS.PUBLISH_DESCRIPTION}
          </>
        )
      }
      confirmLabel={TOURS.PUBLISH_CONFIRM}
      loading={isPublishing}
      onConfirm={() => tour && publish(tour)}
      onCancel={onClose}
    />
  );
}
