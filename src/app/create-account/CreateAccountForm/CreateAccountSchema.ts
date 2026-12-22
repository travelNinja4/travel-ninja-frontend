import { z } from 'zod';
import { loginSchema } from '../../login/LoginForm/LoginSchema';

/** Indian mobile numbers, without the +91 dial code */
export const MOBILE_NUMBER_LENGTH = 10;

/** 5 letters, 4 digits, 1 letter, e.g. ABCDE1234F */
export const PAN_PATTERN = /^[A-Z]{5}\d{4}[A-Z]$/;

/** 2-digit state code, the PAN, entity number, "Z", check character, e.g. 29ABCDE1234F1Z5 */
export const GSTIN_PATTERN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

/** Create-account rules. The app is India-only, so the mobile number is a 10-digit +91 number. */
export const createAccountSchema = z
  .object({
    agencyName: z.string().trim().min(1, 'Agency name is required').max(100),
    fullName: z.string().trim().min(1, 'Contact person’s name is required').max(100),
    // Same email rules and messages as sign in
    email: loginSchema.shape.email,
    mobileNumber: z
      .string()
      .trim()
      .min(1, 'Mobile number is required')
      .regex(/^\d+$/, 'Mobile number must contain only numbers')
      .length(MOBILE_NUMBER_LENGTH, `Mobile number must be ${MOBILE_NUMBER_LENGTH} digits`),
    // Same limits as the agency profile's address fields
    address: z.string().trim().min(1, 'Address is required').max(200),
    // Ids from GET /api/india/states and /api/india/states/{state}/districts, as strings
    state: z.string().min(1, 'Please select a state'),
    district: z.string().min(1, 'Please select a district'),
    city: z.string().trim().min(1, 'City is required').max(50),
    // Indian PIN codes never start with 0
    pincode: z
      .string()
      .trim()
      .min(1, 'PIN code is required')
      .regex(/^[1-9]\d{5}$/, 'Enter a 6-digit PIN code'),
    // Typed in any case; checked and sent in capitals
    pan: z
      .string()
      .trim()
      .toUpperCase()
      .min(1, 'PAN is required')
      .regex(PAN_PATTERN, 'Enter a valid 10-character PAN, e.g. ABCDE1234F'),
    panName: z.string().trim().min(1, 'Name as on PAN is required').max(100),
    // Optional: agencies under the GST threshold may not have one
    gstin: z
      .string()
      .trim()
      .toUpperCase()
      .refine((value) => !value || GSTIN_PATTERN.test(value), 'Enter a valid 15-character GSTIN'),
    // Matches the API's password policy
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
      .regex(/\d/, 'Password must contain at least one number')
      .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character')
      .max(100),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    termStatus: z.boolean().refine(Boolean, 'You must accept the terms'),
  })
  .superRefine(({ pan, gstin, password, confirmPassword }, ctx) => {
    // Characters 3-12 of a GSTIN are the holder's PAN
    if (PAN_PATTERN.test(pan) && GSTIN_PATTERN.test(gstin) && gstin.slice(2, 12) !== pan) {
      ctx.addIssue({
        code: 'custom',
        message: 'GSTIN doesn’t match the PAN above',
        path: ['gstin'],
      });
    }
    if (confirmPassword && password !== confirmPassword) {
      ctx.addIssue({
        code: 'custom',
        message: 'Passwords do not match',
        path: ['confirmPassword'],
      });
    }
  });

export type CreateAccountFormValues = z.infer<typeof createAccountSchema>;
