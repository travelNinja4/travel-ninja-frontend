/**
 * A "⋮" button that opens a short menu of actions, e.g. Duplicate and Delete
 * on a tour card. Each item is a link (`href`) or a button (`onSelect`);
 * `tone: 'danger'` items are shown in red below a divider.
 *
 * - The menu is only rendered while open, in a portal on `document.body`, so
 *   a card's `overflow: hidden` can't clip it. It opens below the button, or
 *   above it when there's no room, and is kept inside the viewport.
 * - Follows the WAI-ARIA menu button pattern: Enter, Space or Arrow Down open
 *   it on the first item, Arrow Up on the last; Arrow keys, Home and End move
 *   between items; Escape and Tab close it and return focus to the button.
 * - A click outside, a scroll or a resize closes it, so only one menu is ever
 *   open and it never drifts away from its button.
 *
 * @example
 * ```tsx
 * import ActionMenu from '@/components/ActionMenu'
 *
 * export default function TourActions({ tour, onDelete }) {
 *   return (
 *     <ActionMenu
 *       label={`More actions for ${tour.title}`}
 *       items={[
 *         { label: 'Duplicate', icon: <Copy size={16} />, href: `/tours/${tour.id}/duplicate` },
 *         { label: 'Delete', icon: <Trash2 size={16} />, tone: 'danger', onSelect: onDelete },
 *       ]}
 *     />
 *   );
 * }
 * ```
 */
'use client';

import {
  KeyboardEvent,
  ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import clsx from 'clsx';
import { EllipsisVertical } from 'lucide-react';
import styles from './ActionMenu.module.scss';

/** Space between the button and the menu, in px */
const GAP = 4;
/** Closest the menu gets to the edge of the viewport, in px */
const VIEWPORT_MARGIN = 8;

export interface ActionMenuItem {
  label: string;

  /**
   * Shown before the label. Pass an element (`<Copy size={16} />`), so a
   * Server Component can build the items too.
   */
  icon?: ReactNode;

  /**
   * Makes the item a link to this page.
   */
  href?: string;

  /**
   * Makes the item a button. Called after the menu closes.
   */
  onSelect?: () => void;

  /**
   * `danger` shows the item in red, below a divider.
   *
   * @default "default"
   */
  tone?: 'default' | 'danger';
}

/**
 * Define the props available for the ActionMenu component.
 */
interface ActionMenuProps {
  /**
   * The actions, in order.
   */
  items: ActionMenuItem[];

  /**
   * Accessible name of the "⋮" button, e.g. "More actions for Coorg Weekend Escape".
   */
  label: string;

  /**
   * Which edge of the button the menu lines up with.
   *
   * @default "start"
   */
  align?: 'start' | 'end';

  className?: string;
}

export default function ActionMenu({ items, label, align = 'start', className }: ActionMenuProps) {
  const triggerId = useId();
  const menuId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  // Null until the open menu has been measured; it stays hidden until then
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);

  const openAt = (index: number) => {
    setActiveIndex(index);
    setOpen(true);
  };

  const close = useCallback((restoreFocus: boolean) => {
    setOpen(false);
    setPosition(null);
    if (restoreFocus) triggerRef.current?.focus();
  }, []);

  // Measured before paint, so the menu never flashes in the wrong place
  useLayoutEffect(() => {
    if (!open || !triggerRef.current || !menuRef.current) return;
    const trigger = triggerRef.current.getBoundingClientRect();
    const menu = menuRef.current.getBoundingClientRect();

    const below = trigger.bottom + GAP;
    const fitsBelow = below + menu.height <= window.innerHeight - VIEWPORT_MARGIN;
    const top = fitsBelow ? below : Math.max(VIEWPORT_MARGIN, trigger.top - GAP - menu.height);
    const preferredLeft = align === 'end' ? trigger.right - menu.width : trigger.left;
    const left = Math.min(
      Math.max(VIEWPORT_MARGIN, preferredLeft),
      window.innerWidth - VIEWPORT_MARGIN - menu.width,
    );
    setPosition({ top, left });
  }, [open, align]);

  useEffect(() => {
    if (open && position) itemRefs.current[activeIndex]?.focus();
  }, [open, position, activeIndex]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (menuRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      close(false);
    };
    const onViewportChange = () => close(false);

    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('resize', onViewportChange);
    // Capture, so scrolling any container (e.g. the page's main area) closes it
    window.addEventListener('scroll', onViewportChange, true);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('scroll', onViewportChange, true);
    };
  }, [open, close]);

  const onTriggerKeyDown = (event: KeyboardEvent) => {
    // Enter and Space reach onClick as a click
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      openAt(event.key === 'ArrowDown' ? 0 : items.length - 1);
    }
  };

  const onMenuKeyDown = (event: KeyboardEvent) => {
    const last = items.length - 1;
    const moves: Record<string, number> = {
      ArrowDown: activeIndex === last ? 0 : activeIndex + 1,
      ArrowUp: activeIndex === 0 ? last : activeIndex - 1,
      Home: 0,
      End: last,
    };

    if (event.key in moves) {
      event.preventDefault();
      setActiveIndex(moves[event.key]);
    } else if (event.key === 'Escape' || event.key === 'Tab') {
      event.preventDefault();
      close(true);
    }
  };

  const select = (item: ActionMenuItem) => {
    close(!item.href);
    item.onSelect?.();
  };

  if (items.length === 0) return null;

  const menu = (
    <div
      ref={menuRef}
      id={menuId}
      role="menu"
      aria-labelledby={triggerId}
      data-testid="ActionMenuListTest"
      className={styles.menu}
      style={{
        top: position?.top ?? 0,
        left: position?.left ?? 0,
        visibility: position ? undefined : 'hidden',
      }}
      onKeyDown={onMenuKeyDown}
    >
      {items.map((item, index) => {
        const danger = item.tone === 'danger';
        const props = {
          ref: (element: HTMLElement | null) => {
            itemRefs.current[index] = element;
          },
          role: 'menuitem',
          tabIndex: -1,
          className: clsx(styles.item, { [styles.danger]: danger }),
          onClick: () => select(item),
          onPointerEnter: () => setActiveIndex(index),
        };
        const content = (
          <>
            {item.icon && (
              <span className={styles.icon} aria-hidden="true">
                {item.icon}
              </span>
            )}
            {item.label}
          </>
        );

        return (
          <div key={item.label} role="none">
            {danger && index > 0 && items[index - 1].tone !== 'danger' && (
              <div role="separator" className={styles.separator} />
            )}
            {item.href ? (
              <Link href={item.href} {...props}>
                {content}
              </Link>
            ) : (
              <button type="button" {...props}>
                {content}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        data-testid="ActionMenuTest"
        className={clsx(styles.trigger, { [styles.open]: open }, className)}
        onClick={() => (open ? close(true) : openAt(0))}
        onKeyDown={onTriggerKeyDown}
      >
        <EllipsisVertical size={18} strokeWidth={1.75} aria-hidden="true" />
      </button>
      {open && createPortal(menu, document.body)}
    </>
  );
}
