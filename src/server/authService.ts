/**
 * Server-only calls to the backend /auth endpoints. Called from server actions (src/actions) and
 * Server Components, never from the browser.
 */

import 'server-only';
import { http } from './http';
import {
  ChangePasswordPayload,
  forgotPassword,
  Login,
  RegisterPayload,
  resetPassword,
} from '@/constants/types';

// Calls that create or change the session persist the backend's Set-Cookie headers on our domain
const withCookies = { persistCookies: true };

export const authService = {
  // Step 1 of registration: saves the form and emails a 6-digit OTP. Nothing is created yet.
  register(data: RegisterPayload) {
    return http.post('/auth/register', data);
  },

  // Resends the registration OTP; 429 within 60 seconds of the last one
  sendOtp(data: { email: string }) {
    return http.post('/auth/send-otp', data);
  },

  // Step 2 of registration: a correct code creates the account. It doesn't sign the user in.
  verifyOtp(data: { email: string; otpCode: string }) {
    return http.post('/auth/verify-otp', data);
  },

  forgotPassword(data: forgotPassword) {
    return http.post('/auth/forgot-password', data);
  },

  validateResetPassword(token: string) {
    return http.get(`/auth/validate/${encodeURIComponent(token)}`);
  },

  resetPassword(data: resetPassword & { token: string }) {
    return http.post('/auth/reset-password', data);
  },

  login(data: Login) {
    return http.post('/auth/login/', data, withCookies);
  },

  logout() {
    return http.post('/auth/logout', {}, withCookies);
  },

  // Signs out every other session; this one stays signed in
  changePassword(data: ChangePasswordPayload) {
    return http.post('/auth/change-password', data);
  },
};
