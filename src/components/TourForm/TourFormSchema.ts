import { z } from 'zod';
import {
  returnsAfterDeparture,
  schedulePricingSchema,
} from '../SchedulePricing/SchedulePricingSchema';
import { itinerarySchema } from '../Itinerary/ItinerarySchema';
import { coverGallerySchema } from '../CoverGallery/CoverGallerySchema';
import { TOUR_FORM } from '@/constants/strings';
import type { TourDetails } from '@/constants/types';
import { fromLines } from '@/utils/tourForm';

export const tourBasicsSchema = z.object({
  title: z.string().trim().min(1, 'Enter a tour title').max(120),
  destination: z.string().trim().min(1, 'Enter a destination').max(120),
  categoryId: z.string().min(1, 'Pick a category'),
  description: z.string().trim().max(2000),
});

export const tourPoliciesSchema = z.object({
  inclusions: z.string().trim().max(2000),
  exclusions: z.string().trim().max(2000),
  cancellationPolicy: z.string().trim().max(2000),
});

export const tourFormSchema = tourBasicsSchema
  .extend(coverGallerySchema.shape)
  .extend(schedulePricingSchema.shape)
  .extend(itinerarySchema.shape)
  .extend(tourPoliciesSchema.shape)
  .refine(returnsAfterDeparture, {
    message: 'Return date can’t be before departure',
    path: ['returnDate'],
  });

/**
 * The tour form's schema with a saved tour's `editRules` on top, so a change the API would refuse
 * (409 TOUR_EDIT_NOT_ALLOWED) shows on its field instead. Locked fields are read-only in the form,
 * so only the one-way rules are checked here:
 *
 *   capacity     not below `minCapacity` (the seats already booked)
 *   inclusions   `add_only`: every saved line stays
 *   exclusions   `remove_only`: no new lines
 *   itinerary    `wording_only`: the same number of days
 */
export const withEditRules = (tour: TourDetails) => {
  const rules = tour.editRules;
  if (!rules) return tourFormSchema;
  const { restrictions, minCapacity } = rules;
  const savedInclusions = (tour.inclusions ?? []).map((line) => line.trim()).filter(Boolean);
  const savedExclusions = (tour.exclusions ?? []).map((line) => line.trim()).filter(Boolean);

  return tourFormSchema.superRefine((values, ctx) => {
    if (minCapacity > 1 && values.capacity < minCapacity) {
      ctx.addIssue({
        code: 'custom',
        path: ['capacity'],
        message: `${minCapacity} ${TOUR_FORM.MIN_CAPACITY_HINT}`,
      });
    }

    if (restrictions.inclusions === 'add_only') {
      const lines = fromLines(values.inclusions);
      const removed = savedInclusions.filter((line) => !lines.includes(line));
      if (removed.length) {
        ctx.addIssue({
          code: 'custom',
          path: ['inclusions'],
          message: `${TOUR_FORM.KEEP_INCLUSIONS} ${removed.join(', ')}`,
        });
      }
    }

    if (restrictions.exclusions === 'remove_only') {
      const added = fromLines(values.exclusions).filter((line) => !savedExclusions.includes(line));
      if (added.length) {
        ctx.addIssue({
          code: 'custom',
          path: ['exclusions'],
          message: `${TOUR_FORM.NO_NEW_EXCLUSIONS} ${added.join(', ')}`,
        });
      }
    }

    if (
      restrictions.itinerary === 'wording_only' &&
      values.itinerary.length !== (tour.itinerary ?? []).length
    ) {
      ctx.addIssue({ code: 'custom', path: ['itinerary'], message: TOUR_FORM.SAME_DAYS });
    }
  });
};
