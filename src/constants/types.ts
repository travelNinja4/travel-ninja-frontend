/**
 * used to store global types in the project
 *
 */

export type OtpProps = {
  otpCode: string;
};

export type Country = {
  name: string;
  code: string;
  length: number;
};

/** A state, or a district within one; the shape the State and District dropdowns use */
export type Region = {
  id: number;
  name: string;
};

/** A state or union territory from GET /api/india/states */
export type IndianState = Region & {
  /** ISO 3166-2:IN code, e.g. `KA` */
  code: string;
  type: 'state' | 'union_territory';
};

/** `data` of GET /api/india/states/{state}/districts */
export type IndianStateDistricts = {
  /** The state the path matched */
  state: IndianState;
  districts: Region[];
};

/**
 * Body of POST /auth/register (step 1 of 2: saves the form and emails an OTP). Country is always
 * India and the role always agency, so neither is sent.
 */
export type RegisterPayload = {
  agencyName: string;
  /** Contact person's name */
  fullName: string;
  email: string;
  /** Dial code and number, e.g. "+91-9876543210" */
  phoneNumber: string;
  /** Building, street and area */
  address: string;
  /** The state's name from GET /api/india/states */
  state: string;
  /** The district's name from GET /api/india/states/{state}/districts */
  district: string;
  city: string;
  /** 6-digit Indian PIN code */
  pincode: string;
  /** e.g. ABCDE1234F */
  pan: string;
  /** Name as on PAN */
  panName: string;
  /** Characters 3-12 must equal `pan`. Left out when the agency has none. */
  gstin?: string;
  password: string;
  termStatus: boolean;
};

export type Login = {
  email: string;
  password: string;
  role?: string;
  /** Keeps the session for 30 days instead of until the browser closes */
  rememberMe?: boolean;
};

export type forgotPassword = {
  email: string;
};

export type resetPassword = {
  newPassword: string;
  confirmPassword: string;
};

/** Body of POST /auth/change-password (Settings → Security) */
export type ChangePasswordPayload = resetPassword & {
  currentPassword: string;
};

/**
 * The email of an agency that registered but hasn't entered its email OTP yet.
 * Kept server-side in an httpOnly cookie, never in client state.
 */
export type PendingVerification = {
  email: string;
};

/**
 * Agencies set draft / published; the API moves a published tour to ongoing / completed as its
 * dates start / end.
 */
export type TourStatus = 'draft' | 'published' | 'ongoing' | 'completed';

/** A tour as returned by the tours API. */
export type Tour = {
  id: number;
  title: string;
  /** Place and region, e.g. "Coorg, Karnataka" */
  destination: string;
  categoryId: number;
  category: MetaOption;
  durationDays: number;
  /** Price per guest in rupees */
  price: number;
  /** Total seats */
  capacity: number;
  status: TourStatus;
  /** "YYYY-MM-DD" */
  departureDate: string;
  /** "YYYY-MM-DD" */
  returnDate: string;
  coverImageUrl: string | null;
  guide: string;
  /** Seats already booked. Not sent by the API yet; until it is, occupancy shows as "—". */
  bookedSeats?: number;
};

/**
 * A tour with its bookings summary, as the bookings screen shows it. The API
 * doesn't send the summary yet; until it does, each value shows as "—".
 */
export type BookingTour = Tour & {
  /** Bookings made for this departure */
  bookingCount?: number;
  /** Payments received so far, in rupees */
  collected?: number;
  /** Booking requests waiting for the agency to confirm */
  pendingCount?: number;
};

/** A page of tours with their bookings summaries, for the bookings screen */
export type BookingTourPage = Omit<TourPage, 'tours'> & { tours: BookingTour[] };

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

/** One guest's booking on a tour, as returned by POST /bookings/search. */
export type TourBooking = {
  id: number;
  /** Shown to guests, e.g. "TN-2026-1042" */
  reference: string;
  customerName: string;
  tourTitle: string;
  /** "YYYY-MM-DD" */
  departureDate: string;
  travelers: number;
  /** Booking total in rupees */
  amount: number;
  status: BookingStatus;
};

export type TourBookingSearch = {
  /** Matches the reference or guest name, case-insensitive */
  search?: string;
  status?: BookingStatus;
};

/** One page of a tour's bookings matching a TourBookingSearch, most recent first. */
export type TourBookingPage = {
  bookings: TourBooking[];
  /** 1-based */
  page: number;
  /** Bookings matching the filters across all pages */
  total: number;
  pageCount: number;
};

/** One day of a saved tour's itinerary */
export type TourItineraryDay = ItineraryDay & {
  id: number;
  /** 1-based */
  day: number;
};

/** One saved photo of a tour */
export type TourPhoto = {
  id: number;
  kind: 'cover' | 'gallery';
  url: string;
  storageKey: string;
  sortOrder: number;
  createdAt: string;
};

/** A single tour as returned by GET /agency/tours/{id}, with everything the tour form edits */
export type TourDetails = Tour & {
  userId: number;
  description: string;
  inclusions: string[];
  exclusions: string[];
  cancellation: string;
  itinerary: TourItineraryDay[];
  /** Gallery photos only: the cover is `coverImageUrl` */
  gallery: TourPhoto[];
  /** What the agency may change right now (the same rules PATCH enforces) */
  editRules?: TourEditRules;
  createdAt: string;
  updatedAt: string;
};

/** `editRules` of GET /agency/tours/{id} */
export type TourEditRules = {
  /** Fields that can't change (sending them unchanged is fine) */
  lockedFields: string[];
  /** Editable fields that can only change one way, e.g. `{ inclusions: 'add_only' }` */
  restrictions: Record<string, string>;
  /** Lowest capacity allowed: the booked seats, at least 1 */
  minCapacity: number;
  canUnpublish: boolean;
  /** Draft or published, with no bookings */
  canDelete: boolean;
  canEditMedia: boolean;
};

/** Fields of the "Basics" section of the tour form */
export type TourBasics = {
  title: string;
  /** Place and region, e.g. "Coorg, Karnataka" */
  destination: string;
  /** `id` of a `tour_category` meta option as a string, since the dropdown holds strings */
  categoryId: string;
  description: string;
};

/**
 * Fields of the "Schedule & pricing" section of the tour form. Number inputs are
 * read with `valueAsNumber`, so an empty one is `NaN` until the schema rejects it.
 */
export type TourSchedule = {
  durationDays: number;
  /** "YYYY-MM-DD" */
  departureDate: string;
  /** "YYYY-MM-DD" */
  returnDate: string;
  /** Price per guest in rupees */
  price: number;
  capacity: number;
  guide: string;
};

/** One day of a tour's itinerary */
export type ItineraryDay = {
  title: string;
  location: string;
  description: string;
};

/** The itinerary part of the tour form, one entry per day in order */
export type TourItinerary = {
  itinerary: ItineraryDay[];
};

/** Fields of the "Inclusions & policy" section of the tour form */
export type TourPolicies = {
  inclusions: string;
  exclusions: string;
  cancellationPolicy: string;
};

/** An image the tour already has. `id` is set for gallery photos; the cover only has a URL. */
export type SavedImage = {
  id?: number;
  url: string;
};

/** A tour image: picked on this device, or already saved with the tour */
export type TourImage = File | SavedImage;

/** Fields of the "Cover & gallery" section of the tour form */
export type TourMedia = {
  coverImage: TourImage | null;
  /** In the order they were added */
  gallery: TourImage[];
};

/** Every field of the tour form, used to create and edit tours */
export type TourFormValues = TourBasics & TourMedia & TourSchedule & TourItinerary & TourPolicies;

/** Every field of the agency profile screen: its public identity, contact details and address */
export type AgencyProfileValues = {
  logo: TourImage | null;
  banner: TourImage | null;
  name: string;
  tagline: string;
  description: string;
  /** States or places the agency runs trips to, as typed, e.g. `Karnataka, Kerala, Goa` */
  destinations: string;
  email: string;
  phone: string;
  website: string;
  street: string;
  /** Region id of the state, as a string for the dropdown; empty when none is picked */
  state: string;
  /** Region id of a district within `state`; empty when none is picked */
  district: string;
  city: string;
  pin: string;
};

/** The agency registration details inside GET /agency/me */
export type AgencyRegistration = {
  id: number;
  agencyName: string;
  address: string;
  state: string;
  /** Null for agencies registered before PAN was collected */
  district: string | null;
  city: string;
  pincode: string;
  /** Null for agencies registered before PAN was collected */
  pan: string | null;
  panName: string | null;
  gstin: string | null;
};

/** The signed-in agency user and its registration, as returned by GET /agency/me */
export type AgencyMe = {
  id: number;
  fullName: string;
  email: string;
  phoneNumber: string | null;
  role: string;
  createdAt: string;
  /** Null only for an agency account without a profile row */
  agency: AgencyRegistration | null;
};

/** The agency's saved profile, as returned by GET and PUT /agency/profile */
export type AgencyProfile = {
  id: number;
  userId: number;
  agencyName: string;
  tagline: string | null;
  description: string | null;
  destinations: string[];
  /** From the agency's registration; read-only on the profile screen */
  email: string;
  /** From the agency's registration; read-only on the profile screen */
  phoneNumber: string | null;
  website: string | null;
  address: string | null;
  city: string | null;
  /** The state's name, e.g. `Karnataka` */
  state: string | null;
  pincode: string | null;
  country: string | null;
};

/**
 * Body of PUT /agency/profile. Replaces every editable field: an optional field left empty is
 * cleared. Email, phone, country, logo and banner aren't part of it.
 */
export type UpdateAgencyProfilePayload = {
  agencyName: string;
  tagline: string;
  description: string;
  /** Comma-separated, as typed; the API trims it and drops blanks and duplicates */
  destinations: string;
  website: string;
  address: string;
  city: string;
  /** The state's name, not its id */
  state: string;
  pincode: string;
};

/** Body of POST /agency/tours/create-tour. Optional text fields are left out when empty. */
export type CreateTourPayload = {
  title: string;
  destination: string;
  categoryId: number;
  description?: string;
  durationDays: number;
  /** "YYYY-MM-DD" */
  departureDate: string;
  /** "YYYY-MM-DD" */
  returnDate: string;
  /** Price per guest in rupees */
  price: number;
  capacity: number;
  /** Guide display name */
  guide: string;
  inclusions: string[];
  exclusions: string[];
  cancellation?: string;
  status: TourStatus;
  itinerary: (ItineraryDay & { day: number })[];
  /** Saving a duplicate: the source tour, whose photos the API copies */
  duplicateOfTourId?: number;
  /** With `duplicateOfTourId`: the source photos to copy. Left out, all are copied; `[]` copies none */
  copyMediaIds?: number[];
};

/** One itinerary day in GET /agency/tours/{id}/duplicate; its text fields may be null */
export type TourDuplicateDay = {
  /** 1-based */
  day: number;
  title: string | null;
  location: string | null;
  description: string | null;
};

/** One of the source tour's photos in GET /agency/tours/{id}/duplicate */
export type TourDuplicatePhoto = {
  id: number;
  kind: 'cover' | 'gallery';
  url: string;
};

/**
 * GET /agency/tours/{id}/duplicate: a tour's data shaped like the create form, to prefill the
 * duplicate tour screen. Nothing is saved until it's sent to POST /agency/tours/create-tour.
 * The title ends in " (Copy)" and the dates are null, as a duplicate is a new departure.
 */
export type TourDuplicate = {
  duplicateOfTourId: number;
  title: string;
  destination: string;
  categoryId: number;
  category: MetaOption | null;
  description: string | null;
  durationDays: number;
  departureDate: string | null;
  returnDate: string | null;
  price: number;
  capacity: number;
  guide: string | null;
  /** The lists may be left out when the source tour has none */
  inclusions?: string[] | null;
  exclusions?: string[] | null;
  cancellation: string | null;
  status: TourStatus;
  itinerary?: TourDuplicateDay[] | null;
  coverImage: TourDuplicatePhoto | null;
  gallery?: TourDuplicatePhoto[] | null;
};

/** Body of PATCH /agency/tours/{id}: only the fields that change. `itinerary` replaces every day. */
export type UpdateTourPayload = Partial<CreateTourPayload>;

/** Statuses the tours API can filter by */
export type TourStatusFilter = TourStatus;

/** Lookup lists POST /agency/meta/options can return */
export type MetaOptionKey = 'tour_status' | 'tour_category';

/** One active lookup value, e.g. `{ id: 6, value: 'Beach', label: 'Beach' }` */
export type MetaOption<T extends string = string> = {
  /** Sent as `categoryId` when creating or searching tours */
  id: number;
  value: T;
  label: string;
};

/** Response of POST /agency/meta/options. Keys that weren't requested come back empty. */
export type MetaOptions = {
  tour_status: MetaOption<TourStatus>[];
  tour_category: MetaOption[];
};

/** Filters of the tours screen, sent to POST /agency/tours/search */
export type TourSearch = {
  /** Matches title or destination, case-insensitive */
  search?: string;
  status?: TourStatusFilter;
  /** `id` of a `tour_category` meta option */
  categoryId?: number;
};

/** One page of the agency's tours matching a TourSearch. */
export type TourPage = {
  tours: Tour[];
  /** 1-based */
  page: number;
  /** Tours matching the filters across all pages */
  total: number;
  pageCount: number;
};

/** A customer's most recent booking that wasn't cancelled */
export type CustomerTrip = {
  bookingId: number;
  tourId: number;
  tourTitle: string;
  /** "YYYY-MM-DD" */
  tripDate: string;
};

/** A guest who has booked one of the agency's tours, as returned by POST /agency/customers/search. */
export type Customer = {
  id: number;
  fullName: string;
  email: string;
  /** Dial code and number, e.g. "+91-9811122334" */
  phoneNumber: string;
  /** Not every customer has entered one */
  city: string | null;
  /** Bookings that weren't cancelled */
  bookingsCount: number;
  /** Rupees across those bookings */
  totalSpend: number;
  lastTrip: CustomerTrip;
};

/** Filters of the customers screen, sent to POST /agency/customers/search */
export type CustomerSearch = {
  /** Matches name, email or city, case-insensitive */
  search?: string;
  /** Exact city from GET /agency/customers/cities, case-insensitive */
  city?: string;
};

/** One page of the agency's customers matching a CustomerSearch, most recently booked first. */
export type CustomerPage = {
  customers: Customer[];
  /** 1-based */
  page: number;
  /** Customers matching the filters across all pages */
  total: number;
  pageCount: number;
};

/**
 * Result returned by every server action. Actions never throw to the client, because Next.js hides
 * thrown error messages in production.
 */
export type ActionResult<T = undefined> =
  | { success: true; data: T }
  | { success: false; errors: string[] };

/** A signed-in device listed under Settings > Active sessions */
export type ActiveSession = {
  id: string;
  /** Browser and OS, e.g. "Chrome on macOS" */
  device: string;
  location: string;
  /** Already formatted, e.g. "2 hours ago" */
  lastActive: string;
  /** The session making this request; it can't revoke itself */
  current?: boolean;
};
