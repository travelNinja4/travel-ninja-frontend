import Bookings from '@/components/Bookings';
import { tourService } from '@/server/tourService';
import { parseToursQuery } from '@/utils/toursQuery';

export default async function BookingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { page, search } = parseToursQuery(await searchParams);
  // Not awaited, so the header renders without waiting for the API
  const tours = tourService.searchTours({ page, search, status: 'published' });
  return <Bookings tours={tours} search={search} />;
}
