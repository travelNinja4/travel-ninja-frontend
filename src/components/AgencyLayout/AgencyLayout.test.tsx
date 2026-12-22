import { render, screen } from '@testing-library/react';
import type { AgencyMe } from '@/constants/types';
import AgencyLayout from './AgencyLayout';

const { getMe } = vi.hoisted(() => ({ getMe: vi.fn<() => Promise<AgencyMe>>() }));

vi.mock('@/server/agencyService', () => ({
  agencyService: { getMe },
}));

vi.mock('../BaseLayout', () => ({
  default: ({ agencyName, children }: { agencyName?: string; children: React.ReactNode }) => (
    <div>
      <aside data-testid="AgencyNameTest">{agencyName}</aside>
      {children}
    </div>
  ),
}));

const me: AgencyMe = {
  id: 7,
  fullName: 'Asha Rao',
  email: 'asha@wanderly.in',
  phoneNumber: '+91-9876543210',
  role: 'agency',
  createdAt: '2026-12-20T16:20:32Z',
  agency: {
    id: 3,
    agencyName: 'Wanderly Travels',
    address: '12, MG Road, Ashok Nagar',
    state: 'Karnataka',
    district: 'Bengaluru Urban',
    city: 'Bengaluru',
    pincode: '560001',
    pan: 'ABCDE1234F',
    panName: 'WANDERLY TRAVELS',
    gstin: '29ABCDE1234F1ZW',
  },
};

describe('AgencyLayout', () => {
  const children = <p data-testid="AgencyLayoutChild">Page</p>;

  beforeEach(() => {
    getMe.mockReset();
  });

  it("shows the signed-in agency's name and the page content", async () => {
    getMe.mockResolvedValue(me);
    render(await AgencyLayout({ children }));
    expect(screen.getByTestId('AgencyNameTest')).toHaveTextContent('Wanderly Travels');
    expect(screen.getByTestId('AgencyLayoutChild')).toBeInTheDocument();
  });

  it('falls back to the user name when the account has no agency', async () => {
    getMe.mockResolvedValue({ ...me, agency: null });
    render(await AgencyLayout({ children }));
    expect(screen.getByTestId('AgencyNameTest')).toHaveTextContent('Asha Rao');
  });

  it('still renders the page when the lookup fails', async () => {
    getMe.mockRejectedValue(new Error('network'));
    render(await AgencyLayout({ children }));
    expect(screen.getByTestId('AgencyNameTest')).toBeEmptyDOMElement();
    expect(screen.getByTestId('AgencyLayoutChild')).toBeInTheDocument();
  });
});
