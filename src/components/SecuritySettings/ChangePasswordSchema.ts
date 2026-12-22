import { z } from 'zod';

/** Validates the change password form before it calls POST /auth/change-password */
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    // Matches the API's password policy
    newPassword: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
      .regex(/\d/, 'Password must contain at least one number')
      .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character')
      .max(100),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .superRefine(({ currentPassword, newPassword, confirmPassword }, ctx) => {
    if (newPassword && newPassword === currentPassword) {
      ctx.addIssue({
        code: 'custom',
        message: 'New password must be different from the current one',
        path: ['newPassword'],
      });
    }
    if (confirmPassword && newPassword !== confirmPassword) {
      ctx.addIssue({ code: 'custom', message: "Passwords don't match", path: ['confirmPassword'] });
    }
  });

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;
