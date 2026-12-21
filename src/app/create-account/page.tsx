import type { Metadata } from 'next';
import { getDistrictsAction } from '@/actions/common';
import AuthLayout from '@/components/AuthLayout';
import { STRINGS } from '@/constants/strings';
import { commonService } from '@/server/commonService';
import CreateAccountForm from './CreateAccountForm/CreateAccountForm';

export const metadata: Metadata = {
  title: `Create your agency account | ${STRINGS.APP_NAME}`,
};

/**
 * Split-screen agency sign up, same layout as sign in.
 * Server component: fetches the states (cached for a day); only CreateAccountForm ships client JavaScript.
 */
export default async function CreateAccountPage() {
  // State is required, so a failed fetch goes to the error page rather than a form nobody can submit
  const states = await commonService.getStates();

  return (
    <AuthLayout
      subtitle={STRINGS.AGENCY_ONBOARDING}
      bannerHeader={STRINGS.CREATE_ACCOUNT_BANNER_HEADER}
      bannerSubText={STRINGS.CREATE_ACCOUNT_BANNER_SUB_TEXT}
    >
      <CreateAccountForm states={states} getDistricts={getDistrictsAction} />
    </AuthLayout>
  );
}
