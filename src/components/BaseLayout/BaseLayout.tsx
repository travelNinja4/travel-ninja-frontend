/**
 * BaseLayout is the app shell for signed-in pages: the sidebar, the header
 * (breadcrumb and actions) and the page content. Only the content scrolls;
 * the sidebar and header stay put.
 *
 * It only renders what it's given; app routes use AgencyLayout, which fetches
 * the signed-in agency and passes its name in.
 *
 * Breakpoints are handled in CSS (no resize listeners), so this stays a
 * server component:
 * - phone   < 768px   rows: Sidebar's top bar, then content
 * - tablet  768px+    columns: Sidebar's rail, then content
 *
 * @example
 * ```tsx
 * import BaseLayout from '@src/components/BaseLayout'
 *
 * export default function DashboardLayout() {
 *   return (
 *     <BaseLayout>
 *       <h1>Dashboard Content</h1>
 *     </BaseLayout>
 *   );
 * }
 * ```
 */

import type { ReactNode } from 'react';
import { logoutAction } from '@/actions/auth';
import AppHeader from '../AppHeader';
import Sidebar from '../Sidebar';
import styles from './BaseLayout.module.scss';

/**
 * Define the props available for the BaseLayout component.
 */
interface BaseLayoutProps {
  /**
   * The page content rendered beside the sidebar.
   */
  children: ReactNode;

  /**
   * Signed-in agency shown in the sidebar footer.
   */
  agencyName?: string;
}

export default function BaseLayout({ children, agencyName }: BaseLayoutProps) {
  return (
    <div data-testid="BaseLayoutTest" className={styles.container}>
      <Sidebar agencyName={agencyName} onSignOut={logoutAction} />
      <div className={styles.content}>
        <AppHeader />
        <main className={styles.mainContent}>{children}</main>
      </div>
    </div>
  );
}
