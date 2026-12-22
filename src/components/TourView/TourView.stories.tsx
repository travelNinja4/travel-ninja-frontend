import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import TourView from './TourView';
import TourViewSkeleton from './TourViewSkeleton';
import { MOCK_TOUR_DETAILS } from '../TourForm/TourForm.mocks';
import { withAppRouter } from '../../../.storybook/decorators/withAppRouter';
import { NotificationProvider } from '@/providers/NotificationProvider';
import type { TourEditRules } from '@/constants/types';

const EDIT_RULES: TourEditRules = {
  lockedFields: [],
  restrictions: {},
  minCapacity: 1,
  canUnpublish: true,
  canDelete: true,
  canEditMedia: true,
};

const meta = {
  title: 'components/TourView',
  component: TourView,
  parameters: {
    layout: 'padded',
  },
  decorators: [
    withAppRouter,
    // The header actions show a toast after a publish or delete
    (Story) => (
      <NotificationProvider>
        <Story />
      </NotificationProvider>
    ),
  ],
  tags: ['autodocs'],
  args: {
    tour: MOCK_TOUR_DETAILS,
  },
} satisfies Meta<typeof TourView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Published: Story = {};

export const Draft: Story = {
  args: { tour: { ...MOCK_TOUR_DETAILS, status: 'draft', editRules: EDIT_RULES } },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile1' } },
};

export const MobileDraft: Story = {
  args: Draft.args,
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
