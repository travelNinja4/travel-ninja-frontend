/**
 * The app shell for signed-in agency pages: fetches who is signed in
 * (GET /agency/me) and renders BaseLayout with the agency's name in the
 * sidebar footer. Use it in route layouts; BaseLayout itself stays a plain
 * component so Storybook can render it.
 *
 * If the lookup fails the page still renders, with the account name left
 * blank: signed-out users are already redirected by the proxy.
 *
 * @example
 * ```tsx
 * import AgencyLayout from '@/components/AgencyLayout'
 *
 * export default function ToursLayout({ children }) {
 *   return <AgencyLayout>{children}</AgencyLayout>;
 * }
 * ```
 */

import type { ReactNode } from 'react';
import { agencyService } from '@/server/agencyService';
import BaseLayout from '../BaseLayout';

/**
 * Define the props available for the AgencyLayout component.
 */
interface AgencyLayoutProps {
  /**
   * The page content rendered beside the sidebar.
   */
  children: ReactNode;
}

export default async function AgencyLayout({ children }: AgencyLayoutProps) {
  const me = await agencyService.getMe().catch(() => null);
  const agencyName = me?.agency?.agencyName ?? me?.fullName ?? '';

  return <BaseLayout agencyName={agencyName}>{children}</BaseLayout>;
}
