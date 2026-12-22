import { COVER_GALLERY } from '@/constants/strings';
import { saveTourPhotos } from './saveTourPhotos';

const calls: string[] = [];
const deleteTourPhotoAction = vi.fn();
const uploadTourPhotoAction = vi.fn();

vi.mock('@/actions/tours', () => ({
  deleteTourPhotoAction: (...args: unknown[]) => deleteTourPhotoAction(...args),
  uploadTourPhotoAction: (...args: unknown[]) => uploadTourPhotoAction(...args),
}));

const file = (name: string) => new File(['x'], name, { type: 'image/jpeg' });
const ok = { success: true, data: undefined };

describe('saveTourPhotos', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    calls.length = 0;
    deleteTourPhotoAction.mockImplementation(async (_tourId: number, photoId: number) => {
      calls.push(`delete ${photoId}`);
      return ok;
    });
    uploadTourPhotoAction.mockImplementation(async (_tourId: number, data: FormData) => {
      calls.push(`${data.get('kind')} ${(data.get('file') as File).name}`);
      return ok;
    });
  });

  it('deletes first, then uploads the cover, then the gallery in order, one photo per call', async () => {
    const errors = await saveTourPhotos(7, {
      cover: file('cover.jpg'),
      gallery: [file('a.jpg'), file('b.jpg')],
      removed: [21, 22],
    });

    expect(errors).toEqual([]);
    expect(calls).toEqual([
      'delete 21',
      'delete 22',
      'cover cover.jpg',
      'gallery a.jpg',
      'gallery b.jpg',
    ]);
    expect(uploadTourPhotoAction).toHaveBeenCalledWith(7, expect.any(FormData));
  });

  it('keeps going after a failure and reports each message once', async () => {
    uploadTourPhotoAction
      .mockResolvedValueOnce({ success: false, errors: [COVER_GALLERY.TOO_LARGE] })
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce({ success: false, errors: [COVER_GALLERY.TOO_LARGE] });

    const errors = await saveTourPhotos(7, {
      cover: null,
      gallery: [file('a.jpg'), file('b.jpg'), file('c.jpg')],
      removed: [],
    });

    expect(uploadTourPhotoAction).toHaveBeenCalledTimes(3);
    expect(errors).toEqual([COVER_GALLERY.TOO_LARGE, COVER_GALLERY.UPLOAD_FAILED]);
  });

  it('makes no calls when nothing changed', async () => {
    expect(await saveTourPhotos(7, { cover: null, gallery: [], removed: [] })).toEqual([]);
    expect(deleteTourPhotoAction).not.toHaveBeenCalled();
    expect(uploadTourPhotoAction).not.toHaveBeenCalled();
  });
});
