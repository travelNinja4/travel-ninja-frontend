/**
 * The read-only tour details screen: what the agency published, laid out the
 * way a guest would read it.
 *
 *   header   title, status, destination and dates; View bookings, and Edit tour on drafts
 *   cover    banner across the page
 *   summary  Schedule & pricing: departure, return, duration, price, seats, guide, category
 *   main     About, Itinerary (a day-by-day timeline), Inclusions & policy, Gallery
 *
 *   phone / tablet  one column: cover, summary, then the main cards
 *   desktop+        cover above; main cards | summary in a side column that stays in view
 *
 * It holds no state, so it stays a Server Component: only the images and links
 * ship JavaScript. Gallery photos open full size in a new tab.
 *
 * @example
 * ```tsx
 * import TourView from '@/components/TourView'
 *
 * export default async function TourPage() {
 *   const tour = await tourService.getTour(id);
 *   return <TourView tour={tour} />;
 * }
 * ```
 */

import { CalendarDays, MapPin, Pencil, Users } from 'lucide-react';
import AppLink from '../AppLink';
import Image from '../Image';
import StatusBadge from '../StatusBadge';
import Typography from '../Typography';
import { ROUTES, TOUR_STATUS_LABEL, TOUR_VIEW } from '@/constants/strings';
import type { TourDetails } from '@/constants/types';
import { formatCurrency, formatDate } from '@/utils/format';
import styles from './TourView.module.scss';

/** The cover spans the content area, beside the sidebar from tablet up */
const COVER_SIZES = '(min-width: 768px) 80vw, 100vw';
/** Matches the gallery grid: 2 columns on phones, 3 on tablets, 4 from desktop up */
const PHOTO_SIZES = '(min-width: 1280px) 15vw, (min-width: 768px) 30vw, 50vw';

const pluralize = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

/**
 * Define the props available for the TourView component.
 */
interface TourViewProps {
  tour: TourDetails;
}

/** A card with a heading, labelled by it */
function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  const titleId = `tour-${id}`;
  return (
    <section aria-labelledby={titleId} className={styles.card}>
      <Typography variant="title-md" tag="h2" id={titleId} className={styles.cardHeader}>
        {title}
      </Typography>
      <div className={styles.cardBody}>{children}</div>
    </section>
  );
}

/** Muted line shown when a section has nothing in it */
function Empty({ children }: { children: string }) {
  return (
    <Typography variant="body-sm" className={styles.empty}>
      {children}
    </Typography>
  );
}

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <div className={styles.listGroup}>
      <Typography variant="label" tag="h3" className={styles.listTitle}>
        {title}
      </Typography>
      {items.length > 0 ? (
        <ul className={styles.list}>
          {items.map((item, index) => (
            <Typography key={index} variant="body" tag="li">
              {item}
            </Typography>
          ))}
        </ul>
      ) : (
        <Empty>{TOUR_VIEW.NOTHING_LISTED}</Empty>
      )}
    </div>
  );
}

export default function TourView({ tour }: TourViewProps) {
  const {
    id,
    title,
    destination,
    category,
    status,
    description,
    coverImageUrl,
    departureDate,
    returnDate,
    durationDays,
    price,
    capacity,
    bookedSeats,
    guide,
    cancellation,
    updatedAt,
  } = tour;

  // The API doesn't promise an order, so sort once here
  const itinerary = [...(tour.itinerary ?? [])].sort((a, b) => a.day - b.day);
  const gallery = [...(tour.gallery ?? [])].sort((a, b) => a.sortOrder - b.sortOrder);
  const inclusions = (tour.inclusions ?? []).filter(Boolean);
  const exclusions = (tour.exclusions ?? []).filter(Boolean);

  const summary = [
    { label: TOUR_VIEW.DEPARTURE, value: formatDate(departureDate) },
    { label: TOUR_VIEW.RETURN, value: formatDate(returnDate) },
    {
      label: TOUR_VIEW.DURATION,
      value: `${pluralize(durationDays, 'day')} · ${pluralize(Math.max(durationDays - 1, 0), 'night')}`,
    },
    { label: TOUR_VIEW.PRICE, value: formatCurrency(price), highlight: true },
    {
      label: TOUR_VIEW.CAPACITY,
      value:
        bookedSeats !== undefined
          ? `${bookedSeats} / ${capacity} ${TOUR_VIEW.BOOKED.toLowerCase()}`
          : String(capacity),
    },
    { label: TOUR_VIEW.GUIDE, value: guide || TOUR_VIEW.NOT_AVAILABLE },
    { label: TOUR_VIEW.CATEGORY, value: category?.label ?? TOUR_VIEW.NOT_AVAILABLE },
  ];

  return (
    <div data-testid="TourViewTest" className={styles.page}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <div className={styles.titleRow}>
            <Typography variant="heading-1" tag="h1" className={styles.title}>
              {title}
            </Typography>
            <StatusBadge status={status}>{TOUR_STATUS_LABEL[status] ?? status}</StatusBadge>
          </div>
          <Typography variant="body" className={styles.meta}>
            <span className={styles.metaItem}>
              <MapPin size={16} strokeWidth={1.75} aria-hidden="true" />
              {destination}
            </span>
            <span className={styles.metaItem}>
              <CalendarDays size={16} strokeWidth={1.75} aria-hidden="true" />
              {formatDate(departureDate)} – {formatDate(returnDate)}
            </span>
          </Typography>
        </div>

        <div className={styles.actions}>
          <AppLink
            href={`${ROUTES.BOOKINGS}/${id}`}
            className={status === 'draft' ? styles.secondaryAction : styles.primaryAction}
          >
            <Users size={18} strokeWidth={1.75} aria-hidden="true" />
            {TOUR_VIEW.VIEW_BOOKINGS}
          </AppLink>
          {/* Only drafts can be edited: published tours are live for guests */}
          {status === 'draft' && (
            <AppLink href={`${ROUTES.TOURS}/${id}/edit`} className={styles.primaryAction}>
              <Pencil size={18} strokeWidth={1.75} aria-hidden="true" />
              {TOUR_VIEW.EDIT}
            </AppLink>
          )}
        </div>
      </header>

      <div className={styles.cover}>
        <Image
          src={coverImageUrl}
          alt={`${TOUR_VIEW.COVER}: ${title}`}
          fill
          preload
          sizes={COVER_SIZES}
          className={styles.coverImage}
        />
      </div>

      <div className={styles.layout}>
        <div className={styles.main}>
          <Section id="about" title={TOUR_VIEW.ABOUT}>
            {description?.trim() ? (
              <Typography variant="body" className={styles.prose}>
                {description}
              </Typography>
            ) : (
              <Empty>{TOUR_VIEW.NO_DESCRIPTION}</Empty>
            )}
          </Section>

          <Section id="itinerary" title={TOUR_VIEW.ITINERARY}>
            {itinerary.length > 0 ? (
              <ol className={styles.timeline}>
                {itinerary.map((day) => (
                  <li key={day.id} className={styles.day}>
                    <span className={styles.dayMarker} aria-hidden="true">
                      {day.day}
                    </span>
                    <div className={styles.dayBody}>
                      <Typography variant="caption-strong" className={styles.dayLabel}>
                        {TOUR_VIEW.DAY} {day.day}
                        {day.location && ` · ${day.location}`}
                      </Typography>
                      <Typography variant="title-sm" tag="h3" className={styles.dayTitle}>
                        {day.title}
                      </Typography>
                      {day.description && (
                        <Typography variant="body-sm" className={styles.prose}>
                          {day.description}
                        </Typography>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <Empty>{TOUR_VIEW.NO_ITINERARY}</Empty>
            )}
          </Section>

          <Section id="policies" title={TOUR_VIEW.INCLUSIONS_TITLE}>
            <div className={styles.lists}>
              <List title={TOUR_VIEW.INCLUDED} items={inclusions} />
              <List title={TOUR_VIEW.EXCLUDED} items={exclusions} />
            </div>
            <div className={styles.listGroup}>
              <Typography variant="label" tag="h3" className={styles.listTitle}>
                {TOUR_VIEW.CANCELLATION}
              </Typography>
              {cancellation?.trim() ? (
                <Typography variant="body" className={styles.prose}>
                  {cancellation}
                </Typography>
              ) : (
                <Empty>{TOUR_VIEW.NO_CANCELLATION}</Empty>
              )}
            </div>
          </Section>

          <Section id="gallery" title={TOUR_VIEW.GALLERY}>
            {gallery.length > 0 ? (
              <ul className={styles.gallery}>
                {gallery.map((photo, index) => (
                  <li key={photo.id} className={styles.photo}>
                    <a
                      href={photo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${TOUR_VIEW.OPEN_PHOTO} ${index + 1}`}
                      className={styles.photoLink}
                    >
                      <Image
                        src={photo.url}
                        alt={`${TOUR_VIEW.PHOTO} ${index + 1}`}
                        fill
                        sizes={PHOTO_SIZES}
                        className={styles.photoImage}
                      />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>{TOUR_VIEW.NO_PHOTOS}</Empty>
            )}
          </Section>
        </div>

        <aside className={styles.aside}>
          <Section id="summary" title={TOUR_VIEW.SUMMARY}>
            <dl className={styles.summary}>
              {summary.map(({ label, value, highlight }) => (
                <div key={label} className={styles.summaryRow}>
                  <Typography variant="body-sm" tag="dt" className={styles.summaryLabel}>
                    {label}
                  </Typography>
                  <Typography
                    variant={highlight ? 'heading-4' : 'body-sm-strong'}
                    tag="dd"
                    className={styles.summaryValue}
                  >
                    {value}
                  </Typography>
                </div>
              ))}
            </dl>
            <Typography variant="caption" className={styles.updated}>
              {TOUR_VIEW.LAST_UPDATED} {formatDate(updatedAt)}
            </Typography>
          </Section>
        </aside>
      </div>
    </div>
  );
}
