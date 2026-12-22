import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { COVER_GALLERY, NOTIFICATION_TYPES, ROUTES, STRINGS, TOUR_FORM } from '@/constants/strings';
import type { TourFormProps } from '@/components/TourForm/TourForm';
import { MOCK_TOUR_DETAILS } from '@/components/TourForm/TourForm.mocks';
import type { TourFormValues } from '@/constants/types';
import { toTourFormValues } from '@/utils/tourForm';
import EditTourForm from './EditTourForm';

const push = vi.fn();
const showNotification = vi.fn();
const updateTourAction = vi.fn();
const saveTourPhotos = vi.fn();

vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('@/providers/NotificationProvider', () => ({
  useNotification: () => ({ showNotification }),
}));
vi.mock('@/actions/tours', () => ({
  updateTourAction: (...args: unknown[]) => updateTourAction(...args),
}));
vi.mock('../../saveTourPhotos', () => ({
  saveTourPhotos: (...args: unknown[]) => saveTourPhotos(...args),
}));

const tour = { ...MOCK_TOUR_DETAILS, status: 'draft' as const };
const saved = toTourFormValues(tour);
let values: TourFormValues;

// The form itself is covered by its own tests; these stand in for a draft's Save draft and Publish
vi.mock('@/components/TourForm', () => ({
  default: ({ onSave }: TourFormProps) => (
    <>
      <button onClick={() => onSave?.(values, 'draft')}>{TOUR_FORM.UPDATE}</button>
      <button onClick={() => onSave?.(values, 'published')}>{TOUR_FORM.PUBLISH}</button>
    </>
  ),
}));

describe('EditTourForm', () => {
  const setup = () => render(<EditTourForm tour={tour} categories={[]} />);
  const update = () => fireEvent.click(screen.getByRole('button', { name: TOUR_FORM.UPDATE }));

  beforeEach(() => {
    vi.clearAllMocks();
    values = saved;
    updateTourAction.mockResolvedValue({ success: true, data: undefined });
    saveTourPhotos.mockResolvedValue([]);
  });

  it('saves photo-only changes without updating the fields', async () => {
    const photo = new File(['x'], 'a.jpg', { type: 'image/jpeg' });
    const [kept] = saved.gallery;
    values = { ...saved, gallery: [kept, photo] };
    setup();
    update();

    await waitFor(() => expect(push).toHaveBeenCalledWith(ROUTES.TOURS));
    expect(updateTourAction).not.toHaveBeenCalled();
    const removed = tour.gallery
      .map(({ id }) => id)
      .filter((id) => id !== (kept as { id: number }).id);
    expect(saveTourPhotos).toHaveBeenCalledWith(tour.id, {
      cover: null,
      gallery: [photo],
      removed,
    });
    expect(showNotification).toHaveBeenCalledWith(
      TOUR_FORM.UPDATED,
      tour.title,
      NOTIFICATION_TYPES.SUCCESS,
    );
  });

  it('warns when photos fail but the fields saved', async () => {
    values = { ...saved, title: 'New title', gallery: [] };
    saveTourPhotos.mockResolvedValue([COVER_GALLERY.DELETE_FAILED]);
    setup();
    update();

    await waitFor(() => expect(push).toHaveBeenCalledWith(ROUTES.TOURS));
    expect(showNotification).toHaveBeenCalledWith(
      COVER_GALLERY.PHOTOS_FAILED,
      COVER_GALLERY.DELETE_FAILED,
      NOTIFICATION_TYPES.WARNING,
    );
  });

  it('sends only the changed fields and goes back to the tours list', async () => {
    values = { ...saved, title: 'Coorg Escape Updated', price: 13000 };
    setup();
    update();

    await waitFor(() => expect(push).toHaveBeenCalledWith(ROUTES.TOURS));
    expect(updateTourAction).toHaveBeenCalledWith(tour.id, {
      title: 'Coorg Escape Updated',
      price: 13000,
    });
    expect(showNotification).toHaveBeenCalledWith(
      TOUR_FORM.UPDATED,
      'Coorg Escape Updated',
      NOTIFICATION_TYPES.SUCCESS,
    );
  });

  it('publishes a draft with its edits in one request', async () => {
    values = { ...saved, title: 'Coorg Escape Updated' };
    setup();
    fireEvent.click(screen.getByRole('button', { name: TOUR_FORM.PUBLISH }));

    await waitFor(() => expect(push).toHaveBeenCalledWith(ROUTES.TOURS));
    expect(updateTourAction).toHaveBeenCalledWith(tour.id, {
      title: 'Coorg Escape Updated',
      status: 'published',
    });
    expect(showNotification).toHaveBeenCalledWith(
      TOUR_FORM.PUBLISHED,
      'Coorg Escape Updated',
      NOTIFICATION_TYPES.SUCCESS,
    );
  });

  it('publishes an unchanged draft', async () => {
    setup();
    fireEvent.click(screen.getByRole('button', { name: TOUR_FORM.PUBLISH }));

    await waitFor(() => expect(push).toHaveBeenCalledWith(ROUTES.TOURS));
    expect(updateTourAction).toHaveBeenCalledWith(tour.id, { status: 'published' });
  });

  it('skips the request when nothing changed', async () => {
    setup();
    update();

    await waitFor(() => expect(push).toHaveBeenCalledWith(ROUTES.TOURS));
    expect(updateTourAction).not.toHaveBeenCalled();
    expect(saveTourPhotos).not.toHaveBeenCalled();
    expect(showNotification).toHaveBeenCalledWith(
      TOUR_FORM.NO_CHANGES,
      tour.title,
      NOTIFICATION_TYPES.INFO,
    );
  });

  it('shows the API’s errors and stays on the form', async () => {
    values = { ...saved, title: 'New title' };
    updateTourAction.mockResolvedValue({ success: false, errors: ['Tour not found'] });
    setup();
    update();

    await waitFor(() =>
      expect(showNotification).toHaveBeenCalledWith(
        STRINGS.ERROR,
        'Tour not found',
        NOTIFICATION_TYPES.ERROR,
      ),
    );
    expect(push).not.toHaveBeenCalled();
  });
});
