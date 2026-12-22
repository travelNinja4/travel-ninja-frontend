/**
 * A tour's bookings table: one row per booking with its reference, guest,
 * tour, departure, travelers, amount and status, a row actions button, and a
 * "Showing X of Y" footer.
 *
 * Every column shows on every screen. Where they don't fit the table scrolls
 * sideways inside its card. The row actions button has no menu yet.
 */
'use client';

import type { ComponentProps } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { MoreHorizontal } from 'lucide-react';
import DataTable from '../DataTable';
import StatusBadge from '../StatusBadge';
import { BOOKING_STATUS_LABEL, BOOKINGS } from '@/constants/strings';
import type { TourBooking } from '@/constants/types';
import { formatCurrency, formatDate } from '@/utils/format';
import styles from './TourBookings.module.scss';

// Module level: no column depends on props, so the table never rebuilds its rows
const COLUMNS: ColumnDef<TourBooking, any>[] = [
  {
    header: BOOKINGS.REFERENCE,
    accessorKey: 'reference',
    cell: ({ row: { original } }) => <span className={styles.reference}>{original.reference}</span>,
  },
  {
    header: BOOKINGS.CUSTOMER,
    accessorKey: 'customerName',
  },
  {
    header: BOOKINGS.TOUR,
    accessorKey: 'tourTitle',
    cell: ({ row: { original } }) => (
      <span className={styles.truncate} title={original.tourTitle}>
        {original.tourTitle}
      </span>
    ),
  },
  {
    header: BOOKINGS.DEPARTURE,
    accessorKey: 'departureDate',
    cell: ({ row: { original } }) => formatDate(original.departureDate),
  },
  {
    header: BOOKINGS.TRAVELERS,
    accessorKey: 'travelers',
  },
  {
    header: BOOKINGS.AMOUNT,
    accessorKey: 'amount',
    cell: ({ row: { original } }) => formatCurrency(original.amount),
  },
  {
    header: BOOKINGS.STATUS,
    accessorKey: 'status',
    cell: ({ row: { original } }) => (
      <StatusBadge status={original.status}>
        {BOOKING_STATUS_LABEL[original.status] ?? original.status}
      </StatusBadge>
    ),
  },
  {
    id: 'actions',
    header: () => <span className={styles.visuallyHidden}>{BOOKINGS.ACTIONS}</span>,
    // No menu yet: the booking actions will open from here
    cell: ({ row: { original } }) => (
      <button
        type="button"
        aria-label={`${BOOKINGS.ACTIONS_FOR} ${original.reference}`}
        className={styles.actions}
      >
        <MoreHorizontal size={18} aria-hidden="true" />
      </button>
    ),
    meta: { align: 'end', width: '3.5rem' },
  },
];

const getRowId = (booking: TourBooking) => String(booking.id);

/**
 * Define the props available for the TourBookingTable component.
 */
interface TourBookingTableProps
  extends Pick<
    ComponentProps<typeof DataTable<TourBooking>>,
    'total' | 'pagination' | 'loading' | 'emptyTitle' | 'emptyDescription'
  > {
  /** One page of bookings. */
  bookings: TourBooking[];
}

export default function TourBookingTable({
  bookings,
  emptyTitle = BOOKINGS.EMPTY_TITLE,
  emptyDescription = BOOKINGS.EMPTY_DESCRIPTION,
  ...rest
}: TourBookingTableProps) {
  return (
    <DataTable
      label={BOOKINGS.LIST_LABEL}
      columns={COLUMNS}
      data={bookings}
      getRowId={getRowId}
      emptyTitle={emptyTitle}
      emptyDescription={emptyDescription}
      className={styles.table}
      {...rest}
    />
  );
}
