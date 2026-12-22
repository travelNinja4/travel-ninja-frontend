import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { SECURITY_SETTINGS, STRINGS } from '@/constants/strings';
import SecuritySettings from './SecuritySettings';
import { MOCK_SESSIONS } from './SecuritySettings.mocks';

const showNotification = vi.fn();
const changePasswordAction = vi.fn();

vi.mock('@/providers/NotificationProvider', () => ({
  useNotification: () => ({ showNotification }),
}));
vi.mock('@/actions/auth', () => ({
  changePasswordAction: (...args: unknown[]) => changePasswordAction(...args),
}));

describe('SecuritySettings', () => {
  const fill = (current: string, next: string, confirm: string) => {
    fireEvent.change(screen.getByLabelText('Current password'), { target: { value: current } });
    fireEvent.change(screen.getByLabelText('New password'), { target: { value: next } });
    fireEvent.change(screen.getByLabelText('Confirm'), { target: { value: confirm } });
    fireEvent.click(screen.getByRole('button', { name: 'Update password' }));
  };

  beforeEach(() => {
    vi.clearAllMocks();
    changePasswordAction.mockResolvedValue({ success: true });
  });

  it('changes the password and clears the form', async () => {
    render(<SecuritySettings sessions={MOCK_SESSIONS} />);
    fill('OldPass1!', 'NewPass1!', 'NewPass1!');

    await waitFor(() =>
      expect(changePasswordAction).toHaveBeenCalledWith({
        currentPassword: 'OldPass1!',
        newPassword: 'NewPass1!',
        confirmPassword: 'NewPass1!',
      }),
    );
    await waitFor(() =>
      expect(showNotification).toHaveBeenCalledWith(
        STRINGS.SUCCESS,
        SECURITY_SETTINGS.PASSWORD_UPDATED,
        expect.anything(),
      ),
    );
    expect(screen.getByLabelText('Current password')).toHaveValue('');
  });

  it("doesn't submit a weak, unchanged or unconfirmed password", async () => {
    render(<SecuritySettings sessions={MOCK_SESSIONS} />);

    fill('OldPass1!', 'weak', 'weak');
    expect(await screen.findByText('Password must be at least 8 characters')).toBeInTheDocument();

    fill('OldPass1!', 'OldPass1!', 'OldPass1!');
    expect(
      await screen.findByText('New password must be different from the current one'),
    ).toBeInTheDocument();

    fill('OldPass1!', 'NewPass1!', 'NewPass2!');
    expect(await screen.findByText("Passwords don't match")).toBeInTheDocument();

    expect(changePasswordAction).not.toHaveBeenCalled();
  });

  it('shows the API error, e.g. a wrong current password', async () => {
    changePasswordAction.mockResolvedValue({
      success: false,
      errors: ['Current password is incorrect'],
    });
    render(<SecuritySettings sessions={MOCK_SESSIONS} />);
    fill('WrongPass1!', 'NewPass1!', 'NewPass1!');

    await waitFor(() =>
      expect(showNotification).toHaveBeenCalledWith(
        STRINGS.ERROR,
        'Current password is incorrect',
        expect.anything(),
      ),
    );
    // Kept so the user can fix the current password and retry
    expect(screen.getByLabelText('New password')).toHaveValue('NewPass1!');
  });

  it('renders the password fields', () => {
    render(<SecuritySettings sessions={MOCK_SESSIONS} />);
    expect(screen.getByLabelText('Current password')).toHaveAttribute('type', 'password');
    expect(screen.getByLabelText('New password')).toBeInTheDocument();
    expect(screen.getByLabelText('Confirm')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Update password' })).toBeInTheDocument();
  });

  it('lists every session and marks the current one', () => {
    render(<SecuritySettings sessions={MOCK_SESSIONS} />);
    // Header row + one row per session
    expect(screen.getAllByRole('row')).toHaveLength(MOCK_SESSIONS.length + 1);
    expect(screen.getByText('Current')).toBeInTheDocument();
  });

  it('offers Revoke on every session but the current one', () => {
    const onRevoke = vi.fn();
    render(<SecuritySettings sessions={MOCK_SESSIONS} onRevoke={onRevoke} />);
    const revokeButtons = screen.getAllByRole('button', { name: 'Revoke' });
    expect(revokeButtons).toHaveLength(MOCK_SESSIONS.length - 1);

    fireEvent.click(revokeButtons[0]);
    expect(onRevoke).toHaveBeenCalledWith(MOCK_SESSIONS[1]);
  });

  it('shows a message when there are no sessions', () => {
    render(<SecuritySettings sessions={[]} />);
    expect(screen.getByText('No other devices are signed in.')).toBeInTheDocument();
  });
});
