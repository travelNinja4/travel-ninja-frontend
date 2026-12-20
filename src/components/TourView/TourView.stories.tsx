import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import TourView from './TourView';
import TourViewSkeleton from './TourViewSkeleton';
import { MOCK_TOUR_DETAILS } from '../TourForm/TourForm.mocks';

const meta = {
  title: 'components/TourView',
  component: TourView,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  args: {
    tour: MOCK_TOUR_DETAILS,
  },
} satisfies Meta<typeof TourView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Published: Story = {};

export const Draft: Story = {
  args: { tour: { ...MOCK_TOUR_DETAILS, status: 'draft' } },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile1' } },
};

export const EmptySections: Story = {
  args: {
    tour: {
      ...MOCK_TOUR_DETAILS,
      description: '',
      itinerary: [],
      inclusions: [],
      exclusions: [],
      cancellation: '',
      gallery: [],
      coverImageUrl: null,
    },
  },
};

export const Loading: Story = {
  render: () => <TourViewSkeleton />,
};
