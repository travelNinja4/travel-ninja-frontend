import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import PublishTourDialog from './PublishTourDialog';
import { NotificationProvider } from '@/providers/NotificationProvider';

const meta = {
  title: 'components/PublishTourDialog',
  component: PublishTourDialog,
  decorators: [
    // Shows a toast once the publish settles
    (Story) => (
      <NotificationProvider>
        <Story />
      </NotificationProvider>
    ),
  ],
  tags: ['autodocs'],
  args: {
    tour: { id: 7, title: 'Coorg Coffee Trails & Abbey Falls' },
    onClose: fn(),
  },
} satisfies Meta<typeof PublishTourDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile1' } },
};
