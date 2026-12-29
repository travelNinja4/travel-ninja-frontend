import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import BookingTourCard from './BookingTourCard';
import BookingTourCardSkeleton from './BookingTourCardSkeleton';
import { MOCK_BOOKING_TOURS } from './BookingTourCard.mocks';

const meta = {
  title: 'components/BookingTourCard',
  component: BookingTourCard,
  parameters: {
    layout: 'centered',
  },
  decorators: [
    (Story) => (
      <div style={{ width: 340 }}>
        <Story />
      </div>
    ),
  ],
  tags: ['autodocs'],
  args: {
    tour: MOCK_BOOKING_TOURS[0],
  },
} satisfies Meta<typeof BookingTourCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const SoldOut: Story = {
  args: { tour: MOCK_BOOKING_TOURS[1] },
};

export const NoSummaryYet: Story = {
  args: {
    tour: {
      ...MOCK_BOOKING_TOURS[0],
      bookedSeats: undefined,
      pendingCount: undefined,
    },
  },
};

export const NoCover: Story = {
  args: { tour: { ...MOCK_BOOKING_TOURS[0], coverImageUrl: null } },
};

export const LongTitle: Story = {
  args: {
    tour: {
      ...MOCK_BOOKING_TOURS[2],
      title: 'Hampi Heritage Trail with Badami, Aihole and Pattadakal Cave Temples',
    },
  },
};

export const Loading: Story = {
  render: () => <BookingTourCardSkeleton />,
};
