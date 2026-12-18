import Bookings from '@/components/Bookings';
import { tourService } from '@/server/tourService';
import { parseToursQuery } from '@/utils/toursQuery';

export default async function BookingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { page } = parseToursQuery(await searchParams);
  // Not awaited, so the header renders without waiting for the API
  const tours = tourService.searchTours({ page });
  return <Bookings tours={tours} />;
}
