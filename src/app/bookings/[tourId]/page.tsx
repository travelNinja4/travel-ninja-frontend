import { notFound } from 'next/navigation';
import TourBookings from '@/components/TourBookings';
import { bookingService } from '@/server/bookingService';
import { ApiError } from '@/server/http';
import { parseTourBookingsQuery } from '@/utils/tourBookingsQuery';

// Largest tour id the API accepts
const MAX_TOUR_ID = 2147483647;

export default async function TourBookingsPage({
  params,
  searchParams,
}: {
  params: Promise<{ tourId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ tourId: id }, query] = await Promise.all([params, searchParams]);
  const tourId = Number(id);
  // Anything else would only come back as a 422, so skip the request
  if (!/^\d+$/.test(id) || tourId < 1 || tourId > MAX_TOUR_ID) notFound();

  const { page, ...filters } = parseTourBookingsQuery(query);
  // Not awaited, so the header renders without waiting for the API
  const bookings = bookingService
    .searchTourBookings({ tourId, page, ...filters })
    .catch((error) => {
      // Missing, or owned by another agency
      if (error instanceof ApiError && error.status === 404) notFound();
      throw error;
    });
  return <TourBookings tourId={tourId} bookings={bookings} filters={filters} />;
}
