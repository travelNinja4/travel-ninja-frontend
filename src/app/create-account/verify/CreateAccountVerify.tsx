'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { verifyOtpAction } from '@/actions/auth';
import OtpVerification from '@/components/OtpVerification';
import { OtpProps, PendingVerification } from '@/constants/types';
import { NOTIFICATION_TYPES, ROUTES, STRINGS } from '@/constants/strings';
import { useNotification } from '@/providers/NotificationProvider';

interface CreateAccountVerifyProps {
  contact: PendingVerification;
}

/**
 * Registration step 2 of 2: the email OTP. A correct code creates the account but doesn't sign
 * the user in, so they go to the login page.
 */
export default function CreateAccountVerify({ contact }: CreateAccountVerifyProps) {
  const router = useRouter();
  const { showNotification } = useNotification();
  const [isPending, startTransition] = useTransition();

  const handleCodeVerify = ({ otpCode }: OtpProps) => {
    startTransition(async () => {
      const result = await verifyOtpAction(otpCode);
      if (!result.success) {
        result.errors.forEach((errMsg) => {
          showNotification(STRINGS.ERROR, errMsg, NOTIFICATION_TYPES.ERROR);
        });
        return;
      }

      showNotification(
        STRINGS.SUCCESS,
        STRINGS.ACCOUNT_CREATED_SUCCESSFUL,
        NOTIFICATION_TYPES.SUCCESS,
      );
      router.push(ROUTES.LOGIN);
    });
  };

  return (
    <OtpVerification
      contact={contact}
      changeContactHref={ROUTES.CREATE_ACCOUNT}
      onSubmit={handleCodeVerify}
      loading={isPending}
    />
  );
}
