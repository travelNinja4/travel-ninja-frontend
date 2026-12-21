import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MOCK_STATES, mockGetDistricts } from '@/components/AgencyProfile/AgencyProfile.mocks';
import { ROUTES, STRINGS } from '@/constants/strings';
import CreateAccountForm from './CreateAccountForm';

const push = vi.fn();
const showNotification = vi.fn();
const registerAction = vi.fn();

vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('@/providers/NotificationProvider', () => ({
  useNotification: () => ({ showNotification }),
}));
vi.mock('@/actions/auth', () => ({
  registerAction: (...args: unknown[]) => registerAction(...args),
}));

describe('CreateAccountForm', () => {
  const getDistricts = vi.fn(mockGetDistricts);
  const setup = () =>
    render(<CreateAccountForm states={MOCK_STATES} getDistricts={getDistricts} />);

  // Labels end with a required "*", and "Password" is also part of "Confirm password"
  const field = (label: string) => screen.getByLabelText(new RegExp(`^${label}`));
  const change = (label: string, value: string) =>
    fireEvent.change(field(label), { target: { value } });
  const pick = async (label: string, option: string) => {
    fireEvent.click(field(label));
    fireEvent.click(await screen.findByRole('option', { name: option }));
  };
  const submit = () =>
    fireEvent.click(screen.getByRole('button', { name: STRINGS.CREATE_ACCOUNT }));

  const fillValid = async () => {
    change(STRINGS.AGENCY_NAME, 'Wanderly Travels');
    change(STRINGS.CONTACT_PERSON_NAME, 'Asha Rao');
    change(STRINGS.BUSINESS_EMAIL, 'ops@youragency.com');
    change(STRINGS.MOBILE_NUMBER, '9876543210');
    change(STRINGS.ADDRESS, '12, MG Road, Ashok Nagar');
    await pick(STRINGS.STATE, 'Karnataka');
    await waitFor(() => expect(field(STRINGS.DISTRICT)).toBeEnabled());
    await pick(STRINGS.DISTRICT, 'Bengaluru Urban');
    change(STRINGS.CITY, 'Bengaluru');
    change(STRINGS.PIN_CODE, '560001');
    change(STRINGS.PAN, 'ABCDE1234F');
    change(STRINGS.PAN_NAME, 'Wanderly Travels Private Limited');
    change(STRINGS.PASSWORD, 'Secret@123');
    change(STRINGS.CONFIRM_PASSWORD, 'Secret@123');
    fireEvent.click(screen.getByRole('checkbox'));
  };

  beforeEach(() => {
    vi.clearAllMocks();
    registerAction.mockResolvedValue({ success: true });
  });

  it('renders the heading, a fixed +91 dial code, no country field and the sign in link', () => {
    setup();

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      STRINGS.CREATE_ACCOUNT_HEADING,
    );
    expect(screen.getByText('+91')).toBeInTheDocument();
    expect(screen.queryByLabelText(/^Country/)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: STRINGS.SIGN_IN })).toHaveAttribute(
      'href',
      ROUTES.LOGIN,
    );
  });

  it('shows validation errors and does not call the API when empty', async () => {
    setup();

    submit();
    expect(await screen.findByText('Agency name is required')).toBeInTheDocument();
    expect(screen.getByText('Address is required')).toBeInTheDocument();
    expect(screen.getByText('Please select a state')).toBeInTheDocument();
    expect(screen.getByText('Please select a district')).toBeInTheDocument();
    expect(screen.getByText('City is required')).toBeInTheDocument();
    expect(screen.getByText('PIN code is required')).toBeInTheDocument();
    expect(screen.getByText('PAN is required')).toBeInTheDocument();
    expect(screen.getByText('Name as on PAN is required')).toBeInTheDocument();
    expect(screen.getByText('You must accept the terms')).toBeInTheDocument();
    expect(registerAction).not.toHaveBeenCalled();
  });

  it('rejects mismatched passwords, a short mobile number and a bad PIN code', async () => {
    setup();

    await fillValid();
    change(STRINGS.MOBILE_NUMBER, '98765');
    change(STRINGS.PIN_CODE, '056001');
    change(STRINGS.CONFIRM_PASSWORD, 'Secret@124');
    submit();

    expect(await screen.findByText('Passwords do not match')).toBeInTheDocument();
    expect(screen.getByText('Mobile number must be 10 digits')).toBeInTheDocument();
    expect(screen.getByText('Enter a 6-digit PIN code')).toBeInTheDocument();
    expect(registerAction).not.toHaveBeenCalled();
  });

  it('rejects a malformed PAN and GSTIN', async () => {
    setup();

    await fillValid();
    change(STRINGS.PAN, 'ABCD1234F');
    change(STRINGS.GSTIN, '29ABCDE1234F1X5');
    submit();

    expect(
      await screen.findByText('Enter a valid 10-character PAN, e.g. ABCDE1234F'),
    ).toBeInTheDocument();
    expect(screen.getByText('Enter a valid 15-character GSTIN')).toBeInTheDocument();
    expect(registerAction).not.toHaveBeenCalled();
  });

  it('rejects a GSTIN issued to a different PAN', async () => {
    setup();

    await fillValid();
    change(STRINGS.GSTIN, '29PQRST5678K1Z5');
    submit();

    expect(await screen.findByText('GSTIN doesn’t match the PAN above')).toBeInTheDocument();
    expect(registerAction).not.toHaveBeenCalled();
  });

  it('accepts a lower-case PAN and a matching GSTIN, sends them in capitals, and leaves GSTIN optional', async () => {
    setup();
    expect(field(STRINGS.GSTIN)).not.toBeRequired();

    await fillValid();
    change(STRINGS.PAN, 'abcde1234f');
    change(STRINGS.GSTIN, '29abcde1234f1z5');
    submit();

    await waitFor(() => expect(push).toHaveBeenCalledWith(ROUTES.VERIFY));
    expect(registerAction).toHaveBeenCalledWith(
      expect.objectContaining({ pan: 'ABCDE1234F', gstin: '29ABCDE1234F1Z5' }),
    );
  });

  it('keeps District disabled until a state is picked, and clears it when the state changes', async () => {
    setup();
    expect(field(STRINGS.DISTRICT)).toBeDisabled();

    await pick(STRINGS.STATE, 'Karnataka');
    expect(getDistricts).toHaveBeenCalledWith(1);
    await waitFor(() => expect(field(STRINGS.DISTRICT)).toBeEnabled());
    await pick(STRINGS.DISTRICT, 'Mysuru');

    await pick(STRINGS.STATE, 'Kerala');
    expect(getDistricts).toHaveBeenLastCalledWith(2);
    expect(field(STRINGS.DISTRICT)).toHaveValue('');
    fireEvent.click(field(STRINGS.DISTRICT));
    expect(await screen.findByRole('option', { name: 'Ernakulam' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'Mysuru' })).not.toBeInTheDocument();
  });

  it('registers the agency with names for state and district, no GSTIN, and moves on to verification', async () => {
    setup();

    await fillValid();
    submit();

    await waitFor(() => expect(push).toHaveBeenCalledWith(ROUTES.VERIFY));
    expect(registerAction).toHaveBeenCalledWith({
      agencyName: 'Wanderly Travels',
      fullName: 'Asha Rao',
      email: 'ops@youragency.com',
      phoneNumber: '+91-9876543210',
      address: '12, MG Road, Ashok Nagar',
      state: 'Karnataka',
      district: 'Bengaluru Urban',
      city: 'Bengaluru',
      pincode: '560001',
      pan: 'ABCDE1234F',
      panName: 'Wanderly Travels Private Limited',
      password: 'Secret@123',
      termStatus: true,
    });
  });

  it('shows each API error and stays on the page', async () => {
    registerAction.mockResolvedValue({ success: false, errors: ['Email already registered'] });
    setup();

    await fillValid();
    submit();

    await waitFor(() =>
      expect(showNotification).toHaveBeenCalledWith(
        STRINGS.ERROR,
        'Email already registered',
        'error',
      ),
    );
    expect(push).not.toHaveBeenCalled();
  });
});
