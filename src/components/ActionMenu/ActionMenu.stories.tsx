import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { Copy, Trash2 } from 'lucide-react';
import ActionMenu from './ActionMenu';

const meta = {
  title: 'components/ActionMenu',
  component: ActionMenu,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    align: { control: 'inline-radio', options: ['start', 'end'] },
  },
  args: {
    label: 'More actions for Coorg Weekend Escape',
    items: [
      { label: 'Duplicate', icon: <Copy size={16} />, onSelect: fn() },
      { label: 'Delete', icon: <Trash2 size={16} />, tone: 'danger', onSelect: fn() },
    ],
  },
} satisfies Meta<typeof ActionMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const SingleAction: Story = {
  args: {
    items: [{ label: 'Duplicate', icon: <Copy size={16} />, onSelect: fn() }],
  },
};

export const AlignedToEnd: Story = {
  args: { align: 'end' },
};
