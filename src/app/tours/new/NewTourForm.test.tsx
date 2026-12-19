import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { COVER_GALLERY, NOTIFICATION_TYPES, ROUTES, STRINGS, TOUR_FORM } from '@/constants/strings';
import type { TourFormProps } from '@/components/TourForm/TourForm';
import type { TourFormValues } from '@/constants/types';
import NewTourForm from './NewTourForm';

const push = vi.fn();
const showNotification = vi.fn();
const createTourAction = vi.fn();
const saveTourPhotos = vi.fn();

vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('@/providers/NotificationProvider', () => ({
  useNotification: () => ({ showNotification }),
}));
vi.mock('@/actions/tours', () => ({
  createTourAction: (...args: unknown[]) => createTourAction(...args),
}));
vi.mock('../saveTourPhotos', () => ({
  saveTourPhotos: (...args: unknown[]) => saveTourPhotos(...args),
}));

const values = {
  title: 'Goa beach escape',
  destination: 'Goa',
  categoryId: '6',
  description: '',
  coverImage: null,
  gallery: [],
  durationDays: 3,
  departureDate: '2026-11-20',
  returnDate: '2026-11-22',
  price: 15000,
  capacity: 12,
  guide: 'arjun',
  itinerary: [{ title: 'Arrival', location: 'Panaji', description: 'Check in' }],
  inclusions: '',
  exclusions: '',
  cancellationPolicy: '',
} satisfies TourFormValues;
let formValues: TourFormValues = values;

// The form itself is covered by its own tests; this stands in for its two create buttons
vi.mock('@/components/TourForm', () => ({
  default: ({ onSave }: TourFormProps) => (
    <>
      <button onClick={() => onSave?.(formValues, 'draft')}>{TOUR_FORM.SAVE_DRAFT}</button>
      <button onClick={() => onSave?.(formValues, 'published')}>{TOUR_FORM.PUBLISH}</button>
    </>
  ),
}));

describe('NewTourForm', () => {
  const guides = [{ value: 'arjun', label: 'Arjun Mehta' }];

  const setup = () => render(<NewTourForm categories={[]} guides={guides} />);
  const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

  beforeEach(() => {
    vi.clearAllMocks();
    formValues = values;
    createTourAction.mockResolvedValue({ success: true, data: { id: 1 } });
    saveTourPhotos.mockResolvedValue([]);
  });

  it('uploads the photos to the new tour', async () => {
    const cover = new File(['x'], 'cover.jpg', { type: 'image/jpeg' });
    const photo = new File(['x'], 'a.jpg', { type: 'image/jpeg' });
    formValues = { ...values, coverImage: cover, gallery: [photo] };
    setup();
    click(TOUR_FORM.SAVE_DRAFT);

    await waitFor(() => expect(push).toHaveBeenCalledWith(ROUTES.TOURS));
    expect(saveTourPhotos).toHaveBeenCalledWith(1, { cover, gallery: [photo], removed: [] });
  });

  it('still leaves the form when photos fail, with a warning, so the tour isn’t created twice', async () => {
    saveTourPhotos.mockResolvedValue([COVER_GALLERY.TOO_LARGE]);
    setup();
    click(TOUR_FORM.SAVE_DRAFT);

    await waitFor(() => expect(push).toHaveBeenCalledWith(ROUTES.TOURS));
    expect(showNotification).toHaveBeenCalledWith(
      COVER_GALLERY.PHOTOS_FAILED,
      COVER_GALLERY.TOO_LARGE,
      NOTIFICATION_TYPES.WARNING,
    );
  });

  it('saves a draft and goes back to the tours list', async () => {
    setup();
    click(TOUR_FORM.SAVE_DRAFT);

    await waitFor(() => expect(push).toHaveBeenCalledWith(ROUTES.TOURS));
    expect(createTourAction).toHaveBeenCalledWith(
      expect.objectContaining({ status: 'draft', categoryId: 6, guide: 'Arjun Mehta' }),
    );
    expect(showNotification).toHaveBeenCalledWith(
      TOUR_FORM.DRAFT_SAVED,
      values.title,
      NOTIFICATION_TYPES.SUCCESS,
    );
  });

  it('publishes the tour', async () => {
    setup();
    click(TOUR_FORM.PUBLISH);

    await waitFor(() => expect(push).toHaveBeenCalledWith(ROUTES.TOURS));
    expect(createTourAction).toHaveBeenCalledWith(expect.objectContaining({ status: 'published' }));
    expect(showNotification).toHaveBeenCalledWith(
      TOUR_FORM.PUBLISHED,
      values.title,
      NOTIFICATION_TYPES.SUCCESS,
    );
  });

  it('shows the API’s errors and stays on the form', async () => {
    createTourAction.mockResolvedValue({ success: false, errors: ['Unknown category'] });
    setup();
    click(TOUR_FORM.PUBLISH);

    await waitFor(() =>
      expect(showNotification).toHaveBeenCalledWith(
        STRINGS.ERROR,
        'Unknown category',
        NOTIFICATION_TYPES.ERROR,
      ),
    );
    expect(push).not.toHaveBeenCalled();
  });
});
