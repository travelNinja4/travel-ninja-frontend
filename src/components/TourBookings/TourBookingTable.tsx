/**
 * A tour's bookings table: one row per booking with its reference, guest,
 * travelers and payment status, and a "Showing X of Y" footer.
 *
 * On phones the reference moves under the guest's name instead of taking its
 * own column, so the payment status stays in view without scrolling sideways.
 */
'use client';

import type { ComponentProps } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import clsx from 'clsx';
import DataTable from '../DataTable';
import StatusBadge from '../StatusBadge';
import type { StatusTone } from '../StatusBadge/StatusBadge';
import { BOOKINGS, PAYMENT_STATUS_LABEL } from '@/constants/strings';
import type { PaymentStatus, TourBooking } from '@/constants/types';
import styles from './TourBookings.module.scss';

const PAYMENT_TONE: Record<PaymentStatus, StatusTone> = {
  unpaid: 'pending',
  paid: 'paid',
  refunded: 'refunded',
};

// Module level: no column depends on props, so the table never rebuilds its rows
const COLUMNS: ColumnDef<TourBooking, any>[] = [
  {
    header: BOOKINGS.REFERENCE,
    accessorKey: 'reference',
    cell: ({ row: { original } }) => (
      <span className={styles.reference}>{original.reference ?? BOOKINGS.NOT_AVAILABLE}</span>
    ),
    meta: { hideBelow: 'tablet' },
  },
  {
    header: BOOKINGS.CUSTOMER,
    accessorKey: 'customerName',
    cell: ({ row: { original } }) => (
      <>
        {original.customerName}
        {/* Phones only (CSS), where the Reference column is hidden */}
        {original.reference && (
          <span className={clsx(styles.reference, styles.mobileReference)}>
            {original.reference}
          </span>
        )}
      </>
    ),
    meta: { className: styles.customer },
  },
  {
    header: BOOKINGS.TRAVELERS,
    accessorKey: 'travelers',
  },
  {
    header: BOOKINGS.PAYMENT,
    accessorKey: 'paymentStatus',
    cell: ({ row: { original } }) => (
      <StatusBadge status={PAYMENT_TONE[original.paymentStatus]}>
        {PAYMENT_STATUS_LABEL[original.paymentStatus] ?? original.paymentStatus}
      </StatusBadge>
    ),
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
