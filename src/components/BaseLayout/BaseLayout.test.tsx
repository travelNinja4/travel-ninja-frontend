import { render, screen } from '@testing-library/react';
import BaseLayout from './BaseLayout';

vi.mock('../Sidebar', () => ({
  default: ({ agencyName }: { agencyName?: string }) => (
    <aside data-testid="SidebarTest">{agencyName}</aside>
  ),
}));

vi.mock('@/actions/auth', () => ({
  logoutAction: vi.fn(),
}));

vi.mock('../AppHeader', () => ({
  default: () => <header data-testid="AppHeaderTest" />,
}));

describe('BaseLayout', () => {
  const baseProps = {
    children: <div data-testid="BaseLayoutChild">BaseLayout Test</div>,
  };

  it('renders the sidebar, the header and the page content inside main', () => {
    render(<BaseLayout {...baseProps} />);

    expect(screen.getByTestId('BaseLayoutTest')).toBeInTheDocument();
    expect(screen.getByTestId('SidebarTest')).toBeInTheDocument();
    expect(screen.getByTestId('AppHeaderTest')).toBeInTheDocument();
    expect(screen.getByRole('main')).toContainElement(screen.getByTestId('BaseLayoutChild'));
  });

  it('passes the agency name to the sidebar', () => {
    render(<BaseLayout {...baseProps} agencyName="Wanderly Travels" />);
    expect(screen.getByTestId('SidebarTest')).toHaveTextContent('Wanderly Travels');
  });
});
