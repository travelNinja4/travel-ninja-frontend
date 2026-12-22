/**
 * The duplicate tour screen: the create tour form, filled from another tour by
 * GET /agency/tours/{id}/duplicate, with Save draft and Publish. Nothing is saved until the
 * agency saves a draft or publishes; leaving the page creates no tour. Any tour can be
 * duplicated, whatever its status.
 *
 * The page shell renders straight away with a form skeleton, so picking Duplicate on a card
 * responds at once while the API (which can take a moment to wake up) answers.
 */

import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TourFormSkeleton } from '@/components/TourForm';
import { STRINGS, TOUR_FORM } from '@/constants/strings';
import { commonService } from '@/server/commonService';
import { ApiError } from '@/server/http';
import { tourService } from '@/server/tourService';
import NewTourForm from '../../new/NewTourForm';

// Largest tour id the API accepts
const MAX_TOUR_ID = 2147483647;

type DuplicateTourPageProps = { params: Promise<{ id: string }> };

export const metadata: Metadata = { title: `${TOUR_FORM.DUPLICATE_TITLE} | ${STRINGS.APP_NAME}` };

/** Waits for the duplicate inside the Suspense boundary, so the skeleton shows meanwhile */
async function DuplicateTourContent({ tourId }: { tourId: number }) {
  // Both requests run in parallel
  const [duplicate, { tour_category }] = await Promise.all([
    tourService.getDuplicate(tourId).catch((error) => {
      // Missing, or owned by another agency
      if (error instanceof ApiError && error.status === 404) notFound();
      throw error;
    }),
    // Without categories the form still works; the source tour's category is kept as an option
    commonService.getMetaOptions(['tour_category']).catch(() => ({ tour_category: [] })),
  ]);

  // Keyed so moving to another tour's duplicate screen starts a fresh form
  return (
    <NewTourForm
      key={duplicate.duplicateOfTourId}
      duplicate={duplicate}
      categories={tour_category}
    />
  );
}

export default async function DuplicateTourPage({ params }: DuplicateTourPageProps) {
  const { id } = await params;
  const tourId = Number(id);
  // Anything else would only come back as a 422, so skip the request
  if (!/^\d+$/.test(id) || tourId < 1 || tourId > MAX_TOUR_ID) notFound();

  return (
    <Suspense fallback={<TourFormSkeleton />}>
      <DuplicateTourContent tourId={tourId} />
    </Suspense>
  );
}
