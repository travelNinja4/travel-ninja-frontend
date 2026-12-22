import { act, fireEvent, render, screen } from '@testing-library/react';
import PublishTourDialog from './PublishTourDialog';
import { TOURS } from '@/constants/strings';
import { publishTourAction } from '@/actions/tours';

vi.mock('@/actions/tours', () => ({ publishTourAction: vi.fn() }));

const showNotification = vi.fn();
vi.mock('@/providers/NotificationProvider', () => ({
  useNotification: () => ({ showNotification }),
}));

describe('PublishTourDialog', () => {
  const tour = { id: 7, title: 'Coorg Coffee Trails' };
  const dialog = () => screen.queryByRole('alertdialog', { name: TOURS.PUBLISH_TITLE });
  const confirm = () =>
    act(async () => {
      fireEvent.click(screen.getByRole('button', { name: TOURS.PUBLISH_CONFIRM }));
    });

  beforeEach(() => {
    showNotification.mockClear();
    vi.mocked(publishTourAction).mockReset();
  });

  it('stays closed without a tour', () => {
    render(<PublishTourDialog tour={null} onClose={vi.fn()} />);
    expect(dialog()).not.toBeInTheDocument();
  });

  it('names the tour and closes on Cancel without publishing', () => {
    const onClose = vi.fn();
    render(<PublishTourDialog tour={tour} onClose={onClose} />);
    expect(dialog()).toHaveTextContent(`${tour.title} ${TOURS.PUBLISH_DESCRIPTION}`);

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalled();
    expect(publishTourAction).not.toHaveBeenCalled();
  });

  it('publishes the tour, then closes and reports it', async () => {
    vi.mocked(publishTourAction).mockResolvedValue({ success: true, data: undefined });
    const onClose = vi.fn();
    render(<PublishTourDialog tour={tour} onClose={onClose} />);
    await confirm();

    expect(publishTourAction).toHaveBeenCalledWith(tour.id);
    expect(onClose).toHaveBeenCalled();
    expect(showNotification).toHaveBeenCalledWith(TOURS.PUBLISHED, tour.title, 'success');
  });

  it('closes and shows each of the API’s errors when the publish fails', async () => {
    vi.mocked(publishTourAction).mockResolvedValue({
      success: false,
      errors: ['Add a departure and return date before publishing'],
    });
    const onClose = vi.fn();
    render(<PublishTourDialog tour={tour} onClose={onClose} />);
    await confirm();

    expect(onClose).toHaveBeenCalled();
    expect(showNotification).toHaveBeenCalledWith(
      'Error!',
      'Add a departure and return date before publishing',
      'error',
    );
  });
});
