import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import TourBookings from './TourBookings';
import { MOCK_BOOKINGS_TOUR, MOCK_TOUR_BOOKINGS } from './TourBookings.mocks';
import type { TourBookingPage } from '@/constants/types';
import { withAppRouter } from '../../../.storybook/decorators/withAppRouter';

const bookingPage = (overrides: Partial<TourBookingPage> = {}): Promise<TourBookingPage> =>
  Promise.resolve({
    tour: MOCK_BOOKINGS_TOUR,
    bookings: MOCK_TOUR_BOOKINGS,
    page: 1,
    total: MOCK_TOUR_BOOKINGS.length,
    pageCount: 1,
    ...overrides,
  });

const meta = {
  title: 'components/TourBookings',
  component: TourBookings,
  parameters: {
    layout: 'padded',
  },
  decorators: [withAppRouter],
  tags: ['autodocs'],
  argTypes: {
    // A promise can't be edited from the controls panel
    bookings: { control: false },
  },
  args: {
    tourId: 3,
    bookings: bookingPage(),
  },
} satisfies Meta<typeof TourBookings>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ManyPages: Story = {
  args: { bookings: bookingPage({ total: 28, pageCount: 3 }) },
};

export const Searched: Story = {
  args: {
    bookings: bookingPage({ bookings: MOCK_TOUR_BOOKINGS.slice(2, 3), total: 1 }),
    search: 'tara',
  },
};

export const LongTourName: Story = {
  args: {
    bookings: bookingPage({
      tour: {
        ...MOCK_BOOKINGS_TOUR,
        title: 'Hampi Heritage Trail with Badami, Aihole and Pattadakal Cave Temples',
      },
    }),
  },
};

export const Empty: Story = {
  args: { bookings: bookingPage({ bookings: [], total: 0, pageCount: 0 }) },
};

export const Loading: Story = {
  args: { bookings: new Promise<TourBookingPage>(() => {}) },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile1' } },
};
