/**
 * The app's toasts: a white card with a tinted icon, the title and message, a dismiss button
 * and, when `showProgress` is set, a thin bar counting down to its auto-dismiss.
 *
 *   ┌───────────────────────────────────────┐
 *   │ (✓)  Tour published               [×] │
 *   │      Coorg Weekend Escape             │
 *   │▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔                    │  progress (optional)
 *   └───────────────────────────────────────┘
 *
 *   phone    full width with a small inset, at the top or bottom of the screen
 *   tablet+  up to 24rem wide, in the corner (or top center) of its `position`
 *
 * Each toast runs its own timer, paused while it is hovered or focused so it can be read and
 * dismissed. Errors and warnings are announced at once (role="alert"); success and info
 * politely (role="status").
 *
 * @example
 * ```tsx
 * import NotificationContainer from '@/components/NotificationContainer'
 *
 * <NotificationContainer
 *   notifications={[{ id: 1, type: 'success', title: 'Tour published', message: 'Coorg' }]}
 *   removeNotification={(id) => remove(id)}
 * />
 * ```
 */
'use client';

import { useEffect, useRef, useState } from 'react';
import { CircleCheck, CircleX, Info, TriangleAlert, X, type LucideIcon } from 'lucide-react';
import clsx from 'clsx';
import Typography from '@/components/Typography';
import { NOTIFICATION } from '@/constants/strings';
import styles from './NotificationContainer.module.scss';

type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface Notification {
  id: number;
  type: NotificationType;
  title: string;
  message: string;
  /** Milliseconds until it dismisses itself; 0 or unset keeps it until closed */
  duration?: number;
  showProgress?: boolean;
  position?: string;
}

/**
 * Define the props available for the NotificationContainer component.
 */
interface NotificationContainerProps {
  /** The notifications to show, oldest first */
  notifications: Notification[];

  /** Called with a notification's id when it is closed or its `duration` runs out */
  removeNotification: (id: number) => void;
}

const POSITIONS = ['top-right', 'top-left', 'bottom-right', 'bottom-left', 'top-center'] as const;
const DEFAULT_POSITION = 'top-right';

const ICONS: Record<NotificationType, LucideIcon> = {
  success: CircleCheck,
  error: CircleX,
  warning: TriangleAlert,
  info: Info,
};

function Toast({
  notification,
  onDismiss,
}: {
  notification: Notification;
  onDismiss: (id: number) => void;
}) {
  const { id, type, title, message, duration = 0, showProgress } = notification;
  const Icon = ICONS[type] ?? Info;
  const [paused, setPaused] = useState(false);
  // Time left when paused, so the timer resumes where it stopped
  const remaining = useRef(duration);
  const startedAt = useRef(0);

  useEffect(() => {
    if (duration <= 0 || paused) return;
    startedAt.current = Date.now();
    const timer = setTimeout(() => onDismiss(id), remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current -= Date.now() - startedAt.current;
    };
  }, [id, duration, paused, onDismiss]);

  const pause = () => setPaused(true);
  const resume = () => setPaused(false);

  return (
    <div
      role={type === 'error' || type === 'warning' ? 'alert' : 'status'}
      className={clsx(styles.toast, styles[type])}
      onMouseEnter={pause}
      onMouseLeave={resume}
      onFocus={pause}
      onBlur={resume}
    >
      <span className={styles.icon} aria-hidden="true">
        <Icon size={18} strokeWidth={2} />
      </span>

      <div className={styles.text}>
        <Typography variant="body-sm-strong" tag="p" className={styles.title}>
          {title}
        </Typography>
        {message && (
          <Typography variant="body-sm" tag="p" className={styles.message}>
            {message}
          </Typography>
        )}
      </div>

      <button
        type="button"
        aria-label={NOTIFICATION.DISMISS}
        title={NOTIFICATION.DISMISS}
        data-testid="notification-close-btn"
        className={styles.close}
        onClick={() => onDismiss(id)}
      >
        <X size={16} strokeWidth={2} aria-hidden="true" />
      </button>

      {showProgress && duration > 0 && (
        <div className={styles.progress} aria-hidden="true">
          <div
            data-testid="progress-bar"
            className={styles.progressBar}
            style={{
              animationDuration: `${duration}ms`,
              animationPlayState: paused ? 'paused' : 'running',
            }}
          />
        </div>
      )}
    </div>
  );
}

export default function NotificationContainer({
  notifications,
  removeNotification,
}: NotificationContainerProps) {
  return (
    <div data-testid="NotificationContainerTest">
      {POSITIONS.map((position) => {
        const here = notifications.filter((n) => (n.position || DEFAULT_POSITION) === position);
        if (here.length === 0) return null;
        return (
          <div key={position} className={clsx(styles.stack, styles[position])}>
            {here.map((notification) => (
              <Toast
                key={notification.id}
                notification={notification}
                onDismiss={removeNotification}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}
