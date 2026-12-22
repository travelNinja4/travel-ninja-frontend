import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import TourForm from './TourForm';
import TourFormSkeleton from './TourFormSkeleton';
import { MOCK_TOUR_DETAILS, MOCK_TOUR_DUPLICATE } from './TourForm.mocks';
import type { MetaOption } from '@/constants/types';

const CATEGORIES: MetaOption[] = [
  { id: 1, value: 'Nature', label: 'Nature' },
  { id: 6, value: 'Beach', label: 'Beach' },
];

const meta = {
  title: 'components/TourForm',
  component: TourForm,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  args: {
    categories: CATEGORIES,
    onSave: fn(),
  },
} satisfies Meta<typeof TourForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Create: Story = {};

export const EditDraft: Story = {
  args: { tour: { ...MOCK_TOUR_DETAILS, status: 'draft' } },
};

/** Filled from another tour, with empty dates and Save draft / Publish */
export const Duplicate: Story = {
  args: { duplicate: MOCK_TOUR_DUPLICATE },
};

/** The duplicate tour screen while the source tour loads */
export const Loading: Story = {
  render: () => <TourFormSkeleton />,
};
