/**
 * The edit tour screen's form. Update sends only the fields that changed, through the
 * `updateTourAction` server action, and the tour keeps its status; then it uploads new photos
 * and removes deleted ones (`saveTourPhotos`). Once the fields are saved the user goes back to
 * the tours list, with a warning if some photos didn't save; if the update fails, the API's
 * errors are shown and the form keeps its values.
 */
'use client';

import { useRouter } from 'next/navigation';
import { updateTourAction } from '@/actions/tours';
import TourForm from '@/components/TourForm';
import type { DropdownOption } from '@/components/Dropdown/Dropdown';
import { COVER_GALLERY, NOTIFICATION_TYPES, ROUTES, STRINGS, TOUR_FORM } from '@/constants/strings';
import type { MetaOption, TourDetails, TourFormValues } from '@/constants/types';
import { useNotification } from '@/providers/NotificationProvider';
import { hasPhotoChanges, toPhotoChanges, toTourUpdatePayload, withGuide } from '@/utils/tourForm';
import { saveTourPhotos } from '../../saveTourPhotos';

interface EditTourFormProps {
  tour: TourDetails;
  categories: MetaOption[];
  guides: DropdownOption<string>[];
}

export default function EditTourForm({ tour, categories, guides }: EditTourFormProps) {
  const router = useRouter();
  const { showNotification } = useNotification();

  // TourForm keeps its fields and buttons disabled until this settles
  const save = async (values: TourFormValues) => {
    // The same guide list TourForm shows, so the tour's own guide is matched
    const payload = toTourUpdatePayload(values, tour, withGuide(guides, tour.guide));
    const fieldsChanged = Object.keys(payload).length > 0;
    const photos = toPhotoChanges(values, tour);

    // Nothing changed: skip the requests
    if (!fieldsChanged && !hasPhotoChanges(photos)) {
      showNotification(TOUR_FORM.NO_CHANGES, values.title, NOTIFICATION_TYPES.INFO);
      router.push(ROUTES.TOURS);
      return;
    }

    if (fieldsChanged) {
      const result = await updateTourAction(tour.id, payload);
      if (!result.success) {
        result.errors.forEach((message) =>
          showNotification(STRINGS.ERROR, message, NOTIFICATION_TYPES.ERROR),
        );
        return;
      }
    }

    // The user leaves the form either way: saving again from it would upload the same photos twice
    const photoErrors = await saveTourPhotos(tour.id, photos);
    showNotification(TOUR_FORM.UPDATED, values.title, NOTIFICATION_TYPES.SUCCESS);
    if (photoErrors.length) {
      showNotification(
        COVER_GALLERY.PHOTOS_FAILED,
        photoErrors.join(' '),
        NOTIFICATION_TYPES.WARNING,
      );
    }
    router.push(ROUTES.TOURS);
  };

  return <TourForm tour={tour} categories={categories} guides={guides} onSave={save} />;
}
