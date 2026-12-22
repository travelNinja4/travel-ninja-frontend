/**
 * The create and edit tour screens: title, description and the action buttons
 * above the tour form. The form owns every card's fields, so the buttons
 * validate and submit them together.
 *
 *   create (no `tour`)  empty form, Save draft and Publish (Enter publishes)
 *   edit a draft        filled with the saved tour, Save draft (Enter) and Publish
 *   edit a live tour    filled with the saved tour, a single Update that keeps
 *                       it published, and a notice above the cards. Its
 *                       `editRules` decide the rest (the price is locked too): locked fields are
 *                       read-only with a hint, inclusions can only grow,
 *                       exclusions only shrink, the itinerary keeps its days,
 *                       capacity stays at or above the booked seats, and the
 *                       photos are disabled when media can't change
 *   duplicate           filled from another tour (`duplicate`), with empty dates
 *                       and the create actions: it's saved as a new tour
 *
 *   phone / tablet  cards stacked, Schedule & pricing below the main cards
 *   desktop+        Basics, Cover & gallery, Itinerary and Inclusions & policy on the left,
 *                   Schedule & pricing in a side column
 *
 * The Basics card (title, destination, category, description) and the
 * Inclusions & policy card (inclusions, exclusions, cancellation policy) live
 * here as they're only used on this screen; their paired fields share a row
 * from tablet up.
 *
 * @example
 * ```tsx
 * import TourForm from '@/components/TourForm'
 *
 * export default async function NewTourPage() {
 *   const { tour_category } = await commonService.getMetaOptions(['tour_category']);
 *   return <TourForm categories={tour_category} />;
 * }
 *
 * export default async function EditTourPage() {
 *   const tour = await tourService.getTour(id);
 *   return <TourForm tour={tour} categories={tour_category} />;
 * }
 * ```
 */
'use client';

import { useId, useMemo, useState } from 'react';
import { Info } from 'lucide-react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { TOUR_BASICS, TOUR_FORM, TOUR_POLICIES, TOUR_STATUS_LABEL } from '@/constants/strings';
import type {
  MetaOption,
  TourDetails,
  TourDuplicate,
  TourFormValues,
  TourStatus,
} from '@/constants/types';
import { toDuplicateFormValues, toTourFormValues, withCategory } from '@/utils/tourForm';
import Typography from '../Typography';
import Button from '../Button';
import PageHeader from '../PageHeader';
import DynamicForm from '../DynamicForm';
import { FieldConfig, FieldWidth } from '../DynamicForm/DynamicForm';
import SchedulePricing from '../SchedulePricing';
import CoverGallery from '../CoverGallery';
import Itinerary, { EMPTY_DAY } from '../Itinerary/Itinerary';
import { tourFormSchema, withEditRules } from './TourFormSchema';
import styles from './TourForm.module.scss';

// Number fields start empty: valueAsNumber reads an empty input as NaN, which the schema rejects
const DEFAULT_VALUES: Partial<TourFormValues> = {
  title: '',
  destination: '',
  categoryId: '',
  description: '',
  coverImage: null,
  gallery: [],
  departureDate: '',
  returnDate: '',
  guide: '',
  itinerary: [EMPTY_DAY],
  inclusions: '',
  exclusions: '',
  cancellationPolicy: '',
};

/**
 * Define the props available for the TourForm component.
 */
export interface TourFormProps {
  /**
   * Active `tour_category` options for the Category field.
   */
  categories: MetaOption[];

  /**
   * The saved tour to edit. Fills the form; a draft keeps Save draft and Publish, any other
   * tour gets a single Update.
   */
  tour?: TourDetails;

  /**
   * Another tour to start a new one from (GET /agency/tours/{id}/duplicate). Fills the form and
   * keeps the create actions. Ignored with `tour`.
   */
  duplicate?: TourDuplicate;

  /**
   * Called with the valid form values and the status the tour is saved with
   * (the tour's own status when updating a live tour). The fields and buttons are disabled
   * until the returned promise settles.
   */
  onSave?: (values: TourFormValues, status: TourStatus) => void | Promise<void>;
}

export default function TourForm({ categories, tour, duplicate, onSave }: TourFormProps) {
  const basicsTitleId = useId();
  const policiesTitleId = useId();

  // A saved tour's category may no longer be active; add it so its field isn't blank
  const sourceCategory = (tour ?? duplicate)?.category ?? undefined;
  const categoryOptions = useMemo(
    () =>
      withCategory(categories, sourceCategory).map(({ id, label }) => ({
        value: String(id),
        label,
      })),
    [categories, sourceCategory],
  );

  // A live tour's rules (editRules of GET /agency/tours/{id}); drafts and new tours have none
  const isLive = tour?.status === 'published';
  const rules = isLive ? tour.editRules : undefined;
  // The API would take a new price on a live tour, but agencies keep the price guests booked at
  const locked = useMemo(
    () => new Set(isLive ? [...(rules?.lockedFields ?? []), 'price'] : []),
    [isLive, rules],
  );
  const restrictions = rules?.restrictions ?? {};

  // Read once, like useForm's defaultValues
  const [defaultValues] = useState(() => {
    if (tour) return toTourFormValues(tour);
    if (duplicate) return toDuplicateFormValues(duplicate);
    return DEFAULT_VALUES;
  });
  const [schema] = useState(() => (tour && rules ? withEditRules(tour) : tourFormSchema));
  const methods = useForm<TourFormValues>({
    resolver: zodResolver(schema),
    defaultValues,
  });
  const { isSubmitting } = methods.formState;

  const basicsFields = useMemo<FieldConfig[]>(
    () => [
      {
        name: 'title',
        label: TOUR_BASICS.TOUR_TITLE,
        type: 'input',
        maxLength: 120,
        required: true,
        disabled: isSubmitting,
      },
      {
        name: 'destination',
        label: TOUR_BASICS.DESTINATION,
        type: 'input',
        maxLength: 120,
        required: true,
        width: FieldWidth.HALF,
        disabled: isSubmitting,
        ...(locked.has('destination') && { readOnly: true, helperText: TOUR_FORM.LOCKED_HINT }),
      },
      {
        name: 'categoryId',
        label: TOUR_BASICS.CATEGORY,
        type: 'select',
        placeholder: TOUR_BASICS.SELECT_CATEGORY,
        options: categoryOptions,
        required: true,
        width: FieldWidth.HALF,
        disabled: isSubmitting,
      },
      {
        name: 'description',
        label: TOUR_BASICS.DESCRIPTION,
        type: 'textarea',
        rows: 5,
        maxLength: 2000,
        disabled: isSubmitting,
      },
    ],
    [categoryOptions, isSubmitting, locked],
  );

  const policiesFields = useMemo<FieldConfig[]>(
    () => [
      {
        name: 'inclusions',
        label: TOUR_POLICIES.INCLUSIONS,
        type: 'textarea',
        rows: 5,
        maxLength: 2000,
        width: FieldWidth.HALF,
        disabled: isSubmitting,
        helperText: restrictions.inclusions === 'add_only' ? TOUR_FORM.ADD_ONLY_HINT : undefined,
      },
      {
        name: 'exclusions',
        label: TOUR_POLICIES.EXCLUSIONS,
        type: 'textarea',
        rows: 5,
        maxLength: 2000,
        width: FieldWidth.HALF,
        disabled: isSubmitting,
        helperText:
          restrictions.exclusions === 'remove_only' ? TOUR_FORM.REMOVE_ONLY_HINT : undefined,
      },
      {
        name: 'cancellationPolicy',
        label: TOUR_POLICIES.CANCELLATION_POLICY,
        type: 'textarea',
        rows: 4,
        maxLength: 2000,
        disabled: isSubmitting,
      },
    ],
    [isSubmitting, restrictions.inclusions, restrictions.exclusions],
  );

  const save = (status: TourStatus) => methods.handleSubmit((values) => onSave?.(values, status));

  return (
    <FormProvider {...methods}>
      <form
        data-testid="TourFormTest"
        noValidate
        className={styles.page}
        onSubmit={save(tour?.status ?? 'published')}
      >
        <PageHeader
          title={
            tour
              ? TOUR_FORM.EDIT_TITLE
              : duplicate
                ? TOUR_FORM.DUPLICATE_TITLE
                : TOUR_FORM.CREATE_TITLE
          }
          description={
            tour
              ? `${tour.title} · ${TOUR_STATUS_LABEL[tour.status]}`
              : duplicate
                ? TOUR_FORM.DUPLICATE_DESCRIPTION
                : TOUR_FORM.CREATE_DESCRIPTION
          }
          actions={
            tour && tour.status !== 'draft' ? (
              <Button type="submit" className={styles.action} disabled={isSubmitting}>
                {TOUR_FORM.UPDATE}
              </Button>
            ) : (
              <>
                {/* Enter submits the form: it publishes a new tour, and saves a draft as a draft */}
                <Button
                  type={tour ? 'submit' : 'button'}
                  variant="secondary"
                  className={styles.action}
                  disabled={isSubmitting}
                  onClick={tour ? undefined : save('draft')}
                >
                  {TOUR_FORM.SAVE_DRAFT}
                </Button>
                <Button
                  type={tour ? 'button' : 'submit'}
                  className={styles.action}
                  disabled={isSubmitting}
                  onClick={tour ? save('published') : undefined}
                >
                  {TOUR_FORM.PUBLISH}
                </Button>
              </>
            )
          }
        />

        {isLive && (
          <div role="note" className={styles.notice}>
            <Info size={18} strokeWidth={1.75} aria-hidden="true" className={styles.noticeIcon} />
            <div>
              <Typography variant="body-sm-strong" tag="p" className={styles.noticeTitle}>
                {TOUR_FORM.LIVE_TITLE}
              </Typography>
              <Typography variant="body-sm" tag="p">
                {TOUR_FORM.LIVE_DESCRIPTION}
              </Typography>
            </div>
          </div>
        )}

        <div className={styles.layout}>
          <div className={styles.main}>
            <section aria-labelledby={basicsTitleId} className={styles.card}>
              <Typography
                variant="title-md"
                tag="h2"
                id={basicsTitleId}
                className={styles.cardHeader}
              >
                {TOUR_BASICS.TITLE}
              </Typography>

              <DynamicForm fields={basicsFields} className={styles.cardBody} />
            </section>

            <CoverGallery disabled={isSubmitting || rules?.canEditMedia === false} />

            <Itinerary
              disabled={isSubmitting}
              fixedDays={restrictions.itinerary === 'wording_only'}
            />

            <section aria-labelledby={policiesTitleId} className={styles.card}>
              <Typography
                variant="title-md"
                tag="h2"
                id={policiesTitleId}
                className={styles.cardHeader}
              >
                {TOUR_POLICIES.TITLE}
              </Typography>

              <DynamicForm fields={policiesFields} className={styles.cardBody} />
            </section>
          </div>

          <aside className={styles.aside}>
            <SchedulePricing
              disabled={isSubmitting}
              locked={locked}
              minCapacity={rules?.minCapacity}
            />
          </aside>
        </div>
      </form>
    </FormProvider>
  );
}
