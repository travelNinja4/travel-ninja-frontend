'use client';

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import NotificationContainer from '@/components/NotificationContainer';
import { Notification } from '@/components/NotificationContainer/NotificationContainer';

export type NotificationType = 'success' | 'error' | 'warning' | 'info';
export type NotificationPosition =
  | 'top-right'
  | 'top-left'
  | 'bottom-right'
  | 'bottom-left'
  | 'top-center';

interface NotificationContextType {
  showNotification: (
    title: string,
    message: string,
    type?: NotificationType,
    duration?: number,
    position?: NotificationPosition,
    showProgress?: boolean,
  ) => void;
  removeNotification: (id: number) => void;
  clearAllNotifications: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);
let notificationId = 0;

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Each toast times its own auto-dismiss (paused while hovered), so nothing is scheduled here.
  // Stable callbacks: a new removeNotification would restart every toast's timer.
  const showNotification = useCallback(
    (
      title: string,
      message: string,
      type: NotificationType = 'info',
      duration: number = 5000,
      position: NotificationPosition = 'top-right',
      showProgress: boolean = false,
    ) => {
      const id = ++notificationId;
      setNotifications((prev) => [
        ...prev,
        { id, title, message, type, duration, position, showProgress },
      ]);
      return id;
    },
    [],
  );

  const removeNotification = useCallback(
    (id: number) => setNotifications((prev) => prev.filter((n) => n.id !== id)),
    [],
  );

  const clearAllNotifications = useCallback(() => setNotifications([]), []);

  const value = useMemo(
    () => ({ showNotification, removeNotification, clearAllNotifications }),
    [showNotification, removeNotification, clearAllNotifications],
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <NotificationContainer
        notifications={notifications}
        removeNotification={removeNotification}
      />
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) throw new Error('useNotification must be used within NotificationProvider');
  return context; // returns { showNotification, removeNotification, clearAllNotifications }
};
