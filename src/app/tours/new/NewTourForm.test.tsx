import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { COVER_GALLERY, NOTIFICATION_TYPES, ROUTES, STRINGS, TOUR_FORM } from '@/constants/strings';
import type { TourFormProps } from '@/components/TourForm/TourForm';
import type { TourFormValues } from '@/constants/types';
import { MOCK_TOUR_DUPLICATE } from '@/components/TourForm/TourForm.mocks';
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
  guide: 'Arjun Mehta',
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
  const setup = () => render(<NewTourForm categories={[]} />);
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

  describe('saving a duplicate', () => {
    const duplicate = MOCK_TOUR_DUPLICATE;

    it('creates the tour as a duplicate, copying the source photos still in the form', async () => {
      const photo = new File(['x'], 'new.jpg', { type: 'image/jpeg' });
      formValues = {
        ...values,
        coverImage: { id: 20, url: 'https://example.com/cover.jpg' },
        // Source photo 21 was removed, 22 kept, one new photo added
        gallery: [{ id: 22, url: 'https://example.com/22.jpg' }, photo],
      };
      render(<NewTourForm categories={[]} duplicate={duplicate} />);
      click(TOUR_FORM.SAVE_DRAFT);

      await waitFor(() => expect(push).toHaveBeenCalledWith(ROUTES.TOURS));
      expect(createTourAction).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'draft',
          duplicateOfTourId: duplicate.duplicateOfTourId,
          copyMediaIds: [20, 22],
        }),
      );
      // Only the new photo is uploaded; the API copied the others
      expect(saveTourPhotos).toHaveBeenCalledWith(1, {
        cover: null,
        gallery: [photo],
        removed: [],
      });
    });

    it('sends the duplicate’s guide name as typed', async () => {
      formValues = { ...values, guide: 'Meera Iyer' };
      render(<NewTourForm categories={[]} duplicate={{ ...duplicate, guide: 'Meera Iyer' }} />);
      click(TOUR_FORM.PUBLISH);

      await waitFor(() => expect(push).toHaveBeenCalled());
      expect(createTourAction).toHaveBeenCalledWith(
        expect.objectContaining({ guide: 'Meera Iyer', status: 'published' }),
      );
    });

    it('leaves the duplicate fields out of a new tour', async () => {
      setup();
      click(TOUR_FORM.PUBLISH);

      await waitFor(() => expect(push).toHaveBeenCalled());
      expect(createTourAction.mock.calls[0][0]).not.toHaveProperty('duplicateOfTourId');
      expect(createTourAction.mock.calls[0][0]).not.toHaveProperty('copyMediaIds');
    });
  });
});
