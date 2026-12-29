import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import Bookings from './Bookings';
import { MOCK_BOOKING_TOURS } from '../BookingTourCard/BookingTourCard.mocks';
import type { BookingTourPage } from '@/constants/types';
import { withAppRouter } from '../../../.storybook/decorators/withAppRouter';

const tourPage = (overrides: Partial<BookingTourPage> = {}): Promise<BookingTourPage> =>
  Promise.resolve({
    tours: MOCK_BOOKING_TOURS,
    page: 1,
    total: MOCK_BOOKING_TOURS.length,
    pageCount: 1,
    ...overrides,
  });

const meta = {
  title: 'components/Bookings',
  component: Bookings,
  parameters: {
    layout: 'padded',
  },
  decorators: [withAppRouter],
  tags: ['autodocs'],
  argTypes: {
    // A promise can't be edited from the controls panel
    tours: { control: false },
  },
  args: {
    tours: tourPage(),
  },
} satisfies Meta<typeof Bookings>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ManyPages: Story = {
  args: { tours: tourPage({ total: 95, pageCount: 10 }) },
};

export const NoMatches: Story = {
  args: { tours: tourPage({ tours: [], total: 0, pageCount: 0 }), search: 'goa' },
};

export const Empty: Story = {
  args: { tours: tourPage({ tours: [], total: 0, pageCount: 0 }) },
};

export const Loading: Story = {
  args: { tours: new Promise<BookingTourPage>(() => {}) },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile1' } },
};
