import type { NotificationType } from '@/providers/NotificationProvider';
import type { PaymentStatus, TourStatus } from './types';

export const STRINGS = {
  APP_NAME: 'TravelNinja',
  LOGIN_BANNER_HEADER: 'Run tours with clarity',
  LOGIN_BANNER_SUB_TEXT:
    'TravelNinja helps Indian tour operators publish departures, fill seats, and track net earnings after platform commission.',
  CREATE_ACCOUNT_BANNER_HEADER: 'Built for tour operators',
  CREATE_ACCOUNT_BANNER_SUB_TEXT:
    'Publish departures, assign guides as labels, chat with guests, and see net earnings after commission — without spreadsheet chaos.',
  AGENCY_ONBOARDING: 'Agency onboarding',
  CREATE_ACCOUNT_HEADING: 'Create your agency account',
  CREATE_ACCOUNT_DESCRIPTION:
    'Start publishing tours in a few minutes. You’ll verify email and mobile next.',
  AGENCY_NAME: 'Agency name',
  AGENCY_NAME_PLACEHOLDER: 'Wanderly Travels',
  CONTACT_PERSON_NAME: 'Contact person’s name',
  FULL_NAME_PLACEHOLDER: 'Full name',
  ADDRESS: 'Address',
  ADDRESS_PLACEHOLDER: 'House / flat no., building, street, area and landmark',
  STATE: 'State',
  SELECT_STATE: 'Select state',
  DISTRICT: 'District',
  SELECT_DISTRICT: 'Select district',
  SELECT_STATE_FIRST: 'Pick a state first',
  CITY: 'City',
  CITY_PLACEHOLDER: 'City or town',
  PIN_CODE: 'PIN code',
  PAN: 'PAN',
  PAN_PLACEHOLDER: 'ABCDE1234F',
  PAN_NAME: 'Name as on PAN',
  PAN_NAME_PLACEHOLDER: 'Exactly as printed on the PAN card',
  GSTIN: 'GSTIN',
  GSTIN_PLACEHOLDER: '29ABCDE1234F1Z5',
  GSTIN_HINT: 'Optional. Add it if your agency is GST-registered.',
  BUSINESS_EMAIL: 'Business email',
  MOBILE_NUMBER: 'Mobile number',
  ENTER_EMAIL: 'Enter email',
  PASSWORD_HINT: 'At least 8 characters with mixed case, a number and a symbol.',
  I_AGREE_TO_THE: 'I agree to the',
  TERMS_OF_SERVICE: 'Terms of Service',
  AND: 'and',
  PRIVACY_POLICY: 'Privacy Policy',
  CREATE_ACCOUNT: 'Create account',
  ALREADY_REGISTERED: 'Already registered?',
  RESET_PASSWORD_BANNER_HEADER: 'Back to your bookings in a minute',
  RESET_PASSWORD_BANNER_SUB_TEXT:
    'Reset your password to regain access to your tours, bookings, and payouts.',
  VERIFICATION_BANNER_HEADER: 'Secure onboarding',
  VERIFICATION_BANNER_SUB_TEXT:
    'We verify your business email so guests can trust who they’re booking with.',
  VERIFICATION: 'Verification',
  VERIFICATION_CODE: 'Verification code',
  VERIFY_YOUR_EMAIL: 'Verify your email',
  ENTER_CODE_SENT_TO: 'Enter the 6-digit code sent to',
  ENTER_COMPLETE_CODE: 'Enter all 6 digits of the code.',
  CHANGE_EMAIL: 'Change email',
  VERIFY_AND_CONTINUE: 'Verify and continue',
  DIDNT_RECEIVE_CODE: 'Didn’t receive a code?',
  RESEND_CODE: 'Resend code',
  RESEND_CODE_IN: 'Resend code in',
  CODE_RESENT: 'A new code is on its way.',
  NO_OPTIONS_FOUND: 'No options found',
  LOADING: 'Loading...',
  COUNTRY_CODE: 'Country code',
  ENTER_MOBILE_NUMBER: 'Enter mobile number',
  PASSWORD_RECOVERY: 'Password recovery',
  ACCOUNT_RECOVERY_BANNER_HEADER: 'Account recovery',
  ACCOUNT_RECOVERY_BANNER_SUB_TEXT:
    'Links expire after a short window. Contact support if you no longer have access to the business email.',
  RESET_YOUR_PASSWORD: 'Reset your password',
  RESET_YOUR_PASSWORD_DESCRIPTION:
    'We’ll email a secure link to reset access to your agency account.',
  AGENCY_EMAIL_PLACEHOLDER: 'ops@youragency.com',
  SEND_RESET_LINK: 'Send reset link',
  BACK_TO_SIGN_IN: 'Back to sign in',
  CHANGE_YOUR_PASSWORD: 'Change your password',
  CHANGE_YOUR_PASSWORD_INSTRUCTION: 'Enter a new password below to change your password.',
  NEW_PASSWORD: 'New password',
  CONFIRM_PASSWORD: 'Confirm password',
  ENTER_NEW_PASSWORD: 'Enter your new password',
  RE_ENTER_NEW_PASSWORD: 'Re-enter your new password',
  RESET_PASSWORD: 'Reset password',
  RESET_LINK_INSTRUCTIONS: 'Reset link sent! Check your email for instructions.',
  SUCCESS: 'Success!',
  ERROR: 'Error!',
  INVALID_TOKEN_INSTRUCTION:
    'To reset password, return to the login page and select Forgot Password to send a new email',
  BACK_TO_LOG_IN: 'Back to log in',
  PASSWORD_RESET_SUCCESS: 'Password reset successful',
  LINK_EXPIRED: 'Link Expired',
  YOUR_OFFLINE: 'You’re offline!',
  WAITING_FOR_CONNECTION: 'Waiting for connection...',
  PLEASE_CONNECT_TO_INTERNET: 'Please reconnect to the internet to continue.',
  AGENCY_OWNER: 'Agency Owner',
  AGENCY_DASHBOARD: 'Agency Dashboard',
  SIGN_IN_HEADING: 'Sign in to your agency',
  SIGN_IN_DESCRIPTION: 'Manage tours, bookings, and payouts in one place.',
  WORK_EMAIL: 'Work email',
  PASSWORD: 'Password',
  ENTER_YOUR_PASSWORD: 'Enter your password',
  REMEMBER_ME: 'Remember me',
  FORGOT_PASSWORD_LINK: 'Forgot password?',
  SIGN_IN: 'Sign in',
  NEW_AGENCY: 'New agency?',
  CREATE_AN_ACCOUNT: 'Create an account',
  LOGGED_IN_SUCCESSFUL: `You’ve logged in successfully!`,
  ACCOUNT_CREATED_SUCCESSFUL: 'Account created successfully',
  SOMETHING_WENT_WRONG: 'Something went wrong',
  CANCEL: 'Cancel',
  CLOSE: 'Close',
  VERIFICATION_SESSION_EXPIRED: 'Your verification session has expired. Please start again.',
};

// Session cookies set by the backend on login (AUTH_COOKIE_NAME / REFRESH_COOKIE_NAME in its config)
export const AUTH_COOKIES = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
} as const;

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  FORGOT_PASSWORD: '/login/forgot-password',
  CREATE_ACCOUNT: '/create-account',
  VERIFY: '/create-account/verify',
  TERMS: '/terms',
  PRIVACY: '/privacy',
  DASHBOARD: '/dashboard',
  TOURS: '/tours',
  NEW_TOUR: '/tours/new',
  BOOKINGS: '/bookings',
  CUSTOMERS: '/customers',
  CALENDAR: '/calendar',
  AVAILABILITY: '/availability',
  MESSAGES: '/messages',
  REVIEWS: '/reviews',
  TOUR_PERFORMANCE: '/insights/tours',
  REVENUE: '/insights/revenue',
  SETTINGS: '/settings',
  BILLING: '/billing',
  AGENCY_PROFILE: '/agency-profile',
} as const;

export const NOTIFICATION = {
  DISMISS: 'Dismiss notification',
};

export const NOTIFICATION_TYPES: Record<string, NotificationType> = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info',
};

export const NAV_SECTION = {
  OPERATIONS: 'Operations',
  ENGAGE: 'Engage',
  INSIGHTS: 'Insights',
  ACCOUNT: 'Account',
};

export const NAV_ITEM = {
  DASHBOARD: 'Dashboard',
  TOURS: 'Tours',
  BOOKINGS: 'Bookings',
  CUSTOMERS: 'Customers',
  CALENDAR: 'Calendar',
  AVAILABILITY: 'Availability',
  MESSAGES: 'Messages',
  REVIEWS: 'Reviews',
  TOUR_PERFORMANCE: 'Tour performance',
  REVENUE: 'Revenue',
  AGENCY_PROFILE: 'Agency profile',
  SETTINGS: 'Settings',
  BILLING: 'Billing & payouts',
};

export const SIDEBAR = {
  MAIN_NAVIGATION: 'Main navigation',
  COLLAPSE: 'Collapse sidebar',
  EXPAND: 'Expand sidebar',
  OPEN_NAVIGATION: 'Open navigation',
  CLOSE_NAVIGATION: 'Close navigation',
  SIGN_OUT: 'Sign out',
  // Placeholder agency until the session's agency is wired in
  AGENCY_NAME: 'Wanderly Travels',
  AGENCY_PLAN: 'Professional plan',
};

export const APP_HEADER = {
  BREADCRUMB: 'Breadcrumb',
  TOGGLE_THEME: 'Toggle dark mode',
  NOTIFICATIONS: 'Notifications',
};

// Last breadcrumb of a screen whose URL ends in an id
export const BREADCRUMB_DETAIL = {
  TOUR: 'Tour details',
  TOUR_BOOKINGS: 'Tour bookings',
};

export const SEARCH_INPUT = {
  PLACEHOLDER: 'Search tours or destinations...',
  CLEAR: 'Clear search',
  LOADING: 'Searching',
};

export const DATE_PICKER = {
  PLACEHOLDER: 'Select date',
  CLEAR: 'Clear',
  TODAY: 'Today',
  DIALOG_LABEL: 'Choose date',
  PREVIOUS_MONTH: 'Previous month',
  NEXT_MONTH: 'Next month',
  PREVIOUS_YEAR: 'Previous year',
  NEXT_YEAR: 'Next year',
  PREVIOUS_YEARS: 'Previous years',
  NEXT_YEARS: 'Next years',
  CHOOSE_MONTH: 'Choose month',
  CHOOSE_YEAR: 'Choose year',
  BACK_TO_DAYS: 'Back to days',
  DATES_SELECTED: 'dates selected',
};

export const TOURS = {
  PAGE_TITLE: 'Tours',
  PAGE_DESCRIPTION: 'Publish, draft, and archive departures for',
  NEW_TOUR: 'New tour',
  ALL_STATUSES: 'All statuses',
  ALL_CATEGORIES: 'All categories',
  STATUS_FILTER: 'Filter by status',
  CATEGORY_FILTER: 'Filter by category',
  NO_MATCHES_TITLE: 'No tours match your filters',
  NO_MATCHES_DESCRIPTION: 'Try a different search term, status or category.',
  LOAD_ERROR_TITLE: 'We couldn’t load your tours',
  LOAD_ERROR_DESCRIPTION: 'Check your connection and try again.',
  TRY_AGAIN: 'Try again',
  LOADING: 'Loading tours',
  PAGE_EMPTY_TITLE: 'No tours on this page',
  PAGE_EMPTY_DESCRIPTION: 'Go back to an earlier page to see your tours.',
  LIST_LABEL: 'Tours',
  EMPTY_TITLE: 'No tours yet',
  EMPTY_DESCRIPTION: 'Tours you create will show up here.',
  SHOWING: 'Showing',
  OF: 'of',
  DEPARTURE: 'Departure',
  PRICE: 'Price',
  CAPACITY: 'Capacity',
  OCCUPANCY: 'Occupancy',
  EDIT: 'Edit',
  VIEW: 'View',
  DUPLICATE: 'Duplicate',
  MORE_ACTIONS: 'More actions for',
  DELETE: 'Delete',
  DELETE_TITLE: 'Delete this tour?',
  DELETE_DESCRIPTION: 'will be removed with its itinerary and photos. This can’t be undone.',
  DELETE_CONFIRM: 'Delete tour',
  DELETED: 'Tour deleted',
  DELETE_FAILED: 'We couldn’t delete this tour',
  PUBLISH: 'Publish',
  PUBLISH_TITLE: 'Publish this tour?',
  PUBLISH_DESCRIPTION: 'will go live, and guests will be able to find and book it.',
  PUBLISH_CONFIRM: 'Publish tour',
  PUBLISHED: 'Tour published',
  PUBLISH_FAILED: 'We couldn’t publish this tour',
  // Shown for a value the API hasn't sent
  NOT_AVAILABLE: '—',
};

/** The read-only tour details screen */
export const TOUR_VIEW = {
  LOADING: 'Loading tour',
  EDIT: 'Edit tour',
  VIEW_BOOKINGS: 'View bookings',
  COVER: 'Cover image',
  ABOUT: 'About this tour',
  NO_DESCRIPTION: 'No description added.',
  ITINERARY: 'Itinerary',
  NO_ITINERARY: 'No itinerary days added.',
  DAY: 'Day',
  INCLUSIONS_TITLE: 'Inclusions & policy',
  INCLUDED: 'Included',
  EXCLUDED: 'Not included',
  NOTHING_LISTED: 'Nothing listed.',
  CANCELLATION: 'Cancellation policy',
  NO_CANCELLATION: 'No cancellation policy added.',
  GALLERY: 'Gallery',
  NO_PHOTOS: 'No gallery photos yet.',
  PHOTO: 'Gallery photo',
  OPEN_PHOTO: 'Open gallery photo',
  SUMMARY: 'Schedule & pricing',
  DEPARTURE: 'Departure',
  RETURN: 'Return',
  DURATION: 'Duration',
  PRICE: 'Price per guest',
  CAPACITY: 'Seats',
  BOOKED: 'Booked',
  GUIDE: 'Guide',
  CATEGORY: 'Category',
  LAST_UPDATED: 'Last updated',
  NOT_AVAILABLE: '—',
};

export const BOOKINGS = {
  PAGE_TITLE: 'Bookings',
  PAGE_DESCRIPTION: 'Open a tour to see who’s coming and confirm new requests.',
  TOUR_SEARCH_PLACEHOLDER: 'Search by tour or destination...',
  LOADING: 'Loading tours',
  NO_TOURS_TITLE: 'No published tours',
  NO_TOURS_DESCRIPTION: 'Tours you publish will show up here.',
  NO_TOUR_MATCHES_TITLE: 'No tours match your search',
  NO_TOUR_MATCHES_DESCRIPTION: 'Try a different tour name or destination.',
  TOTAL_SEATS: 'Total seats',
  SEATS_BOOKED: 'Seats booked',
  TO_CONFIRM: 'to confirm',
  VIEW_BOOKINGS: 'View bookings',
  DEPARTED: 'departed',
  DEPARTS_TODAY: 'departs today',
  TOMORROW: 'tomorrow',
  IN: 'in',
  DAYS: 'days',
  SEATS_FILLED: 'seats filled',
  DEPARTS: 'Departs',
  SEARCH_PLACEHOLDER: 'Search reference or guest...',
  LIST_LABEL: 'Bookings',
  REFERENCE: 'Reference',
  CUSTOMER: 'Customer',
  TRAVELERS: 'Travelers',
  PAYMENT: 'Payment',
  LOADING_BOOKINGS: 'Loading bookings',
  EMPTY_TITLE: 'No bookings yet',
  EMPTY_DESCRIPTION: 'Guests who book this tour will show up here.',
  NO_MATCHES_TITLE: 'No bookings match your search',
  NO_MATCHES_DESCRIPTION: 'Try a different reference or guest name.',
  PAGE_EMPTY_TITLE: 'No bookings on this page',
  PAGE_EMPTY_DESCRIPTION: 'Go back to an earlier page to see the bookings.',
  LOAD_BOOKINGS_ERROR_TITLE: 'We couldn’t load these bookings',
  // Shown for a value the API hasn't sent
  NOT_AVAILABLE: '—',
  LOAD_ERROR_TITLE: 'We couldn’t load your tours',
  LOAD_ERROR_DESCRIPTION: 'Check your connection and try again.',
  TRY_AGAIN: 'Try again',
};

export const CUSTOMERS = {
  PAGE_TITLE: 'Customers',
  PAGE_DESCRIPTION: 'Guests who have booked',
  TOURS: 'tours',
  LIST_LABEL: 'Customers',
  SEARCH_PLACEHOLDER: 'Search by name, email, or city...',
  ALL_CITIES: 'All cities',
  CITY_FILTER: 'Filter by city',
  CUSTOMER: 'Customer',
  CONTACT: 'Contact',
  CITY: 'City',
  BOOKINGS: 'Bookings',
  TOTAL_SPEND: 'Total spend',
  LAST_TRIP: 'Last trip',
  ACTIONS: 'Actions',
  VIEW: 'View',
  DETAILS_TITLE: 'Customer details',
  EMAIL: 'Email',
  MOBILE_NUMBER: 'Mobile number',
  LAST_TRIP_DATE: 'Last trip date',
  EMPTY_TITLE: 'No customers yet',
  EMPTY_DESCRIPTION: 'Guests show up here once they book one of your tours.',
  NO_MATCHES_TITLE: 'No customers match your search',
  NO_MATCHES_DESCRIPTION: 'Try a different name, email or city.',
  PAGE_EMPTY_TITLE: 'No customers on this page',
  PAGE_EMPTY_DESCRIPTION: 'Go back to an earlier page to see your customers.',
  LOADING: 'Loading customers',
  LOAD_ERROR_TITLE: 'We couldn’t load your customers',
  LOAD_ERROR_DESCRIPTION: 'Check your connection and try again.',
  TRY_AGAIN: 'Try again',
  // Shown for a value the customer hasn't entered
  NOT_AVAILABLE: '—',
};

export const TOUR_FORM = {
  CREATE_TITLE: 'Create tour',
  CREATE_DESCRIPTION: 'Build a departure guests can discover and book.',
  EDIT_TITLE: 'Edit tour',
  DUPLICATE_TITLE: 'Duplicate tour',
  LOADING: 'Loading tour',
  DUPLICATE_DESCRIPTION:
    'A copy of the tour with its photos. Pick new dates, then save it as a draft or publish it.',
  SAVE_DRAFT: 'Save draft',
  PUBLISH: 'Publish',
  UPDATE: 'Update',
  DRAFT_SAVED: 'Draft saved',
  PUBLISHED: 'Tour published',
  UPDATED: 'Tour updated',
  NO_CHANGES: 'No changes to save',
  UPDATE_FAILED: 'We couldn’t update this tour',
  LIVE_TITLE: 'This tour is live',
  LIVE_DESCRIPTION:
    'Guests can already book it, so some details, including the dates and the price, are locked.',
  LOCKED_HINT: 'Locked while the tour is live',
  ADD_ONLY_HINT: 'You can add items but not remove them while the tour is live',
  REMOVE_ONLY_HINT: 'You can remove items but not add new ones while the tour is live',
  WORDING_ONLY_HINT: 'Days can be reworded but not added or removed while the tour is live',
  MIN_CAPACITY_HINT: 'seats are booked, so capacity can’t go lower',
  KEEP_INCLUSIONS: 'Inclusions can’t be removed while the tour is live. Put back:',
  NO_NEW_EXCLUSIONS: 'Exclusions can’t be added while the tour is live. Take out:',
  SAME_DAYS: 'Keep the same number of days while the tour is live',
};

export const TOUR_BASICS = {
  TITLE: 'Basics',
  TOUR_TITLE: 'Tour title',
  DESTINATION: 'Destination',
  CATEGORY: 'Category',
  SELECT_CATEGORY: 'Select category',
  DESCRIPTION: 'Description',
};

export const COVER_GALLERY = {
  TITLE: 'Cover & gallery',
  COVER: 'Cover image',
  COVER_PROMPT: 'Upload a cover image',
  DROP_HINT: 'Drag and drop, or click to browse',
  COVER_HINT:
    'JPG, PNG or WebP up to 5 MB. Wide images work best; keep the subject centred, as tour cards crop to a wide banner.',
  COVER_PREVIEW: 'Cover image preview',
  REPLACE: 'Replace',
  REMOVE: 'Remove',
  GALLERY: 'Gallery',
  GALLERY_HINT: 'Add photos of the stays, food and highlights. Pick several at once.',
  ADD_PHOTO: 'Add photo',
  PHOTO: 'Gallery photo',
  REMOVE_PHOTO: 'Remove photo',
  INVALID_TYPE: 'Use a JPG, PNG or WebP image',
  TOO_LARGE: 'Images must be 5 MB or smaller',
  GALLERY_FULL: 'The gallery holds up to 10 photos',
  COVER_REQUIRED: 'Add a cover image',
  GALLERY_REQUIRED: 'Add at least one gallery photo',
  UPLOAD_FAILED: 'We couldn’t upload this photo',
  DELETE_FAILED: 'We couldn’t remove this photo',
  /** Notification title when the tour saved but some photos didn't */
  PHOTOS_FAILED: 'Tour saved, but some photos weren’t',
};

export const TOUR_POLICIES = {
  TITLE: 'Inclusions & policy',
  INCLUSIONS: 'Inclusions',
  EXCLUSIONS: 'Exclusions',
  CANCELLATION_POLICY: 'Cancellation policy',
};

export const AGENCY_PREVIEW = {
  TITLE: 'Preview',
  DEFAULT_BANNER: 'Banner preview',
  NAME_PLACEHOLDER: 'Your agency name',
  ADD_TAGLINE: 'Add a tagline',
  ADD_DESCRIPTION: 'Add a description',
  ADD_DESTINATIONS: 'Add destinations',
  DESTINATIONS: 'Destinations',
  BANNER: 'Profile banner',
  LOGO: 'Agency logo',
};

export const AGENCY_PROFILE = {
  TITLE: 'Agency profile',
  DESCRIPTION: 'Public identity guests see when browsing your tours.',
  SAVE: 'Save changes',
  WELCOME: 'Welcome to TravelNinja',
  WELCOME_HINT:
    'Add a tagline, description and at least one destination so guests can find you. It takes about 5 minutes.',
  PROFILE: 'Profile',
  COMPLETE: 'complete',
  OF: 'of',
  IDENTITY: 'Identity',
  LOGO: 'Logo',
  UPLOAD_LOGO: 'Upload logo',
  REPLACE_LOGO: 'Replace logo',
  LOGO_PREVIEW: 'Agency logo',
  LOGO_HINT: 'Using your initials for now. Square PNG or JPG, at least 256×256.',
  LOGO_SET_HINT: 'Square PNG or JPG, at least 256×256.',
  BANNER: 'Profile banner',
  OPTIONAL: '(optional)',
  BROWSE: 'Browse',
  BANNER_PROMPT: 'or drag a wide image here',
  BANNER_HINT: 'Recommended 1600×480. Until you add one, guests see a plain green banner.',
  BANNER_PREVIEW: 'Profile banner preview',
  REPLACE: 'Replace',
  REMOVE: 'Remove',
  AGENCY_NAME: 'Agency name',
  TAGLINE: 'Tagline',
  TAGLINE_PLACEHOLDER: 'e.g. Curated journeys across India',
  TAGLINE_HINT: 'One short line under your name. Say what makes your trips different.',
  DESCRIPTION_LABEL: 'Description',
  DESCRIPTION_PLACEHOLDER:
    'Tell guests who you are, the kind of trips you run and what they can expect — group size, guides, pricing.',
  DESTINATIONS: 'Destinations served',
  DESTINATIONS_PLACEHOLDER: 'e.g. Karnataka, Kerala, Goa',
  CONTACT: 'Contact & address',
  EMAIL: 'Email',
  MOBILE_NUMBER: 'Mobile number',
  WEBSITE: 'Website',
  ADDRESS: 'Address',
  CITY: 'City',
  STATE: 'State',
  STATE_PLACEHOLDER: 'Select state',
  DISTRICT: 'District',
  DISTRICT_PLACEHOLDER: 'Select district',
  PICK_STATE_FIRST: 'Pick a state first',
  PIN: 'PIN',
  SAVED: 'Profile saved',
  NO_CHANGES: 'No changes to save',
  FROM_REGISTRATION: 'From your registration. Contact support to change it.',
  // Validation
  INVALID_EMAIL: 'Enter a valid email address',
  INVALID_WEBSITE: 'Enter a full link, starting with https://',
  INVALID_PIN: 'Enter a 6-digit PIN code',
};

export const SCHEDULE_PRICING = {
  TITLE: 'Schedule & pricing',
  DURATION: 'Duration (days)',
  DEPARTURE_DATE: 'Departure date',
  RETURN_DATE: 'Return date',
  PRICE: 'Price per person (INR)',
  CAPACITY: 'Capacity',
  GUIDE: 'Guide name',
};

export const ITINERARY = {
  TITLE: 'Itinerary',
  ADD_DAY: 'Add day',
  REMOVE_DAY: 'Remove',
  DAY: 'Day',
  UNTITLED: 'Untitled',
  DAY_TITLE: 'Title',
  LOCATION: 'Location',
  DESCRIPTION: 'Description',
};

// Categories the tours API accepts
export const PAGINATION = {
  LABEL: 'Pagination',
  PAGE: 'Page',
  MORE_PAGES: 'More pages',
};

export const TABLE = {
  SHOWING: 'Showing',
  OF: 'of',
  LOADING: 'Loading',
  EMPTY_TITLE: 'Nothing to show',
  EMPTY_DESCRIPTION: 'Records will show up here once there are some.',
};

export const TOUR_STATUS_LABEL: Record<TourStatus, string> = {
  draft: 'Draft',
  published: 'Published',
  ongoing: 'Ongoing',
  completed: 'Completed',
};

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  unpaid: 'Pending',
  paid: 'Paid',
  refunded: 'Refunded',
};

/**
 * The saved theme. With nothing saved, the app follows the OS preference.
 * The key is also read by the inline script in app/layout.tsx.
 */
export const THEME = {
  STORAGE_KEY: 'theme',
  LIGHT: 'light',
  DARK: 'dark',
} as const;

/**
 * Viewport ranges shared with the SCSS breakpoints in src/styles/_mixins.scss.
 */
export const MEDIA_QUERIES = {
  // < 768px: the sidebar is a slide-in drawer here
  PHONE: '(max-width: 767.98px)',
  // 768–1023px: the sidebar starts collapsed to an icon rail here
  TABLET_ONLY: '(min-width: 768px) and (max-width: 1023.98px)',
  PREFERS_DARK: '(prefers-color-scheme: dark)',
} as const;

export const SECURITY_SETTINGS = {
  TITLE: 'Security',
  CHANGE_PASSWORD: 'Change password',
  CURRENT_PASSWORD: 'Current password',
  NEW_PASSWORD: 'New password',
  CONFIRM_PASSWORD: 'Confirm',
  UPDATE_PASSWORD: 'Update password',
  PASSWORD_UPDATED: 'Password updated. Your other devices have been signed out.',
  SESSIONS_TITLE: 'Active sessions',
  DEVICE: 'Device',
  LOCATION: 'Location',
  LAST_ACTIVE: 'Last active',
  ACTIONS: 'Actions',
  CURRENT: 'Current',
  REVOKE: 'Revoke',
  NO_SESSIONS: 'No other devices are signed in.',
};
