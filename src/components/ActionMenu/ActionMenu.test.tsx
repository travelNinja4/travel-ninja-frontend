import { render, screen, fireEvent } from '@testing-library/react';
import ActionMenu, { type ActionMenuItem } from './ActionMenu';

describe('ActionMenu', () => {
  const onDuplicate = vi.fn();
  const onDelete = vi.fn();
  const items: ActionMenuItem[] = [
    { label: 'Duplicate', onSelect: onDuplicate },
    { label: 'Open', href: '/tours/3' },
    { label: 'Delete', tone: 'danger', onSelect: onDelete },
  ];

  const setup = (props: Partial<Parameters<typeof ActionMenu>[0]> = {}) =>
    render(<ActionMenu label="More actions for Coorg" items={items} {...props} />);
  const trigger = () => screen.getByRole('button', { name: 'More actions for Coorg' });
  const item = (name: string) => screen.getByRole('menuitem', { name });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('is closed until the button is clicked', () => {
    setup();
    expect(trigger()).toHaveAttribute('aria-haspopup', 'menu');
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('opens on click with focus on the first item', () => {
    setup();
    fireEvent.click(trigger());

    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(screen.getAllByRole('menuitem')).toHaveLength(3);
    expect(item('Duplicate')).toHaveFocus();
  });

  it('opens on Arrow Up with focus on the last item', () => {
    setup();
    fireEvent.keyDown(trigger(), { key: 'ArrowUp' });
    expect(item('Delete')).toHaveFocus();
  });

  it('moves between items with the arrow keys, Home and End, wrapping around', () => {
    setup();
    fireEvent.click(trigger());
    const menu = screen.getByRole('menu');

    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    expect(item('Open')).toHaveFocus();
    fireEvent.keyDown(menu, { key: 'End' });
    expect(item('Delete')).toHaveFocus();
    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    expect(item('Duplicate')).toHaveFocus();
    fireEvent.keyDown(menu, { key: 'ArrowUp' });
    expect(item('Delete')).toHaveFocus();
    fireEvent.keyDown(menu, { key: 'Home' });
    expect(item('Duplicate')).toHaveFocus();
  });

  it('closes on Escape and returns focus to the button', () => {
    setup();
    fireEvent.click(trigger());
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
  });

  it('closes on a click outside', () => {
    setup();
    fireEvent.click(trigger());
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('closes when the page scrolls', () => {
    setup();
    fireEvent.click(trigger());
    fireEvent.scroll(window);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('closes and runs the action of the chosen item', () => {
    setup();
    fireEvent.click(trigger());
    fireEvent.click(item('Delete'));

    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onDuplicate).not.toHaveBeenCalled();
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('renders an item with href as a link', () => {
    setup();
    fireEvent.click(trigger());
    expect(item('Open')).toHaveAttribute('href', '/tours/3');
  });

  it('puts a divider before the danger items', () => {
    setup();
    fireEvent.click(trigger());
    expect(screen.getAllByRole('separator')).toHaveLength(1);
    expect(item('Delete')).toHaveClass('danger');
  });

  it('renders nothing without items', () => {
    const { container } = setup({ items: [] });
    expect(container).toBeEmptyDOMElement();
  });
});
