import { cache, Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import TourView, { TourViewSkeleton } from '@/components/TourView';
import { STRINGS } from '@/constants/strings';
import { ApiError } from '@/server/http';
import { tourService } from '@/server/tourService';

// Largest tour id the API accepts
const MAX_TOUR_ID = 2147483647;

type TourPageProps = { params: Promise<{ id: string }> };

/** The tour id from the URL, or a 404 for anything the API would only reject with a 422 */
const parseTourId = (id: string) => {
  const tourId = Number(id);
  if (!/^\d+$/.test(id) || tourId < 1 || tourId > MAX_TOUR_ID) notFound();
  return tourId;
};

// Once per request: the page title and the page body share the same response
const getTour = cache((tourId: number) =>
  tourService.getTour(tourId).catch((error) => {
    // Missing, or owned by another agency
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }),
);

export async function generateMetadata({ params }: TourPageProps): Promise<Metadata> {
  const tour = await getTour(parseTourId((await params).id));
  return { title: `${tour.title} | ${STRINGS.APP_NAME}` };
}

/** Waits for the tour inside the Suspense boundary, so the skeleton shows meanwhile */
async function TourContent({ tourId }: { tourId: number }) {
  return <TourView tour={await getTour(tourId)} />;
}

export default async function TourPage({ params }: TourPageProps) {
  const tourId = parseTourId((await params).id);
  return (
    <Suspense fallback={<TourViewSkeleton />}>
      <TourContent tourId={tourId} />
    </Suspense>
  );
}
