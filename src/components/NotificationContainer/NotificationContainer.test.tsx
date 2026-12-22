import type { Mock } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import type { Notification } from './NotificationContainer';
import NotificationContainer from './NotificationContainer';
import { NOTIFICATION } from '@/constants/strings';

describe('NotificationContainer', () => {
  const baseNotification: Notification = {
    id: 1,
    type: 'success',
    title: 'Tour published',
    message: 'Coorg Weekend Escape',
    duration: 3000,
    showProgress: true,
    position: 'top-right',
  };

  let removeNotificationMock: Mock;

  beforeEach(() => {
    removeNotificationMock = vi.fn();
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  const renderContainer = (notifications: Notification[] = [baseNotification]) =>
    render(
      <NotificationContainer
        notifications={notifications}
        removeNotification={removeNotificationMock}
      />,
    );

  it('shows the title and message', () => {
    renderContainer();
    expect(screen.getByText('Tour published')).toBeInTheDocument();
    expect(screen.getByText('Coorg Weekend Escape')).toBeInTheDocument();
  });

  it('auto-dismisses after its duration', () => {
    renderContainer();
    vi.advanceTimersByTime(2999);
    expect(removeNotificationMock).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(removeNotificationMock).toHaveBeenCalledWith(1);
  });

  it('stays until closed without a duration', () => {
    renderContainer([{ ...baseNotification, duration: 0 }]);
    vi.advanceTimersByTime(60_000);
    expect(removeNotificationMock).not.toHaveBeenCalled();
  });

  it('pauses its timer while hovered, then resumes with the time left', () => {
    renderContainer();
    const toast = screen.getByRole('status');
    vi.advanceTimersByTime(1000);
    fireEvent.mouseEnter(toast);
    vi.advanceTimersByTime(10_000);
    expect(removeNotificationMock).not.toHaveBeenCalled();

    fireEvent.mouseLeave(toast);
    vi.advanceTimersByTime(1999);
    expect(removeNotificationMock).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(removeNotificationMock).toHaveBeenCalledWith(1);
  });

  it('keeps a toast’s timer when another toast arrives', () => {
    const { rerender } = renderContainer();
    vi.advanceTimersByTime(2000);
    rerender(
      <NotificationContainer
        notifications={[baseNotification, { ...baseNotification, id: 2, duration: 0 }]}
        removeNotification={removeNotificationMock}
      />,
    );
    act(() => vi.advanceTimersByTime(1000));
    expect(removeNotificationMock).toHaveBeenCalledWith(1);
  });

  it('announces errors and warnings as alerts, the rest as status', () => {
    renderContainer([
      { ...baseNotification, id: 1, type: 'error' },
      { ...baseNotification, id: 2, type: 'warning' },
      { ...baseNotification, id: 3, type: 'success' },
      { ...baseNotification, id: 4, type: 'info' },
    ]);
    expect(screen.getAllByRole('alert')).toHaveLength(2);
    expect(screen.getAllByRole('status')).toHaveLength(2);
  });

  it('groups toasts by position', () => {
    renderContainer([
      { ...baseNotification, id: 1, position: 'top-right' },
      { ...baseNotification, id: 2, position: 'bottom-left' },
      { ...baseNotification, id: 3 },
    ]);
    const stacks = screen.getByTestId('NotificationContainerTest').children;
    expect(stacks).toHaveLength(2);
    expect(stacks[0].children).toHaveLength(2);
  });

  it('shows the progress bar only with showProgress', () => {
    renderContainer();
    expect(screen.getByTestId('progress-bar')).toBeInTheDocument();
    cleanup();

    renderContainer([{ ...baseNotification, showProgress: false }]);
    expect(screen.queryByTestId('progress-bar')).not.toBeInTheDocument();
  });

  it('closes from its dismiss button', () => {
    renderContainer();
    fireEvent.click(screen.getByRole('button', { name: NOTIFICATION.DISMISS }));
    expect(removeNotificationMock).toHaveBeenCalledWith(1);
  });
});
