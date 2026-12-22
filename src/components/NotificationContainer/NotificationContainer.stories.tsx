import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import NotificationContainer from './NotificationContainer';

const meta = {
  title: 'components/NotificationContainer',
  component: NotificationContainer,
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
  args: {
    removeNotification: fn(),
    notifications: [],
  },
} satisfies Meta<typeof NotificationContainer>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every type, stacked top-right; they stay until closed */
export const AllTypes: Story = {
  args: {
    notifications: [
      { id: 1, type: 'success', title: 'Tour published', message: 'Coorg Weekend Escape' },
      {
        id: 2,
        type: 'error',
        title: 'Error!',
        message: 'Add a departure and return date before publishing',
      },
      {
        id: 3,
        type: 'warning',
        title: 'Some photos didn’t upload',
        message: 'Open the tour to add them again.',
      },
      { id: 4, type: 'info', title: 'No changes to save', message: '' },
    ],
  },
};

/** Counts down to its auto-dismiss; hovering pauses it */
export const WithProgress: Story = {
  args: {
    notifications: [
      {
        id: 1,
        type: 'success',
        title: 'Tour deleted',
        message: 'Coorg Weekend Escape',
        duration: 60_000,
        showProgress: true,
      },
    ],
  },
};
