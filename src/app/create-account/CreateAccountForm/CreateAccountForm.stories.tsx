import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { withAppRouter } from '../../../../.storybook/decorators/withAppRouter';
import AuthLayout from '@/components/AuthLayout';
import { MOCK_STATES, mockGetDistricts } from '@/components/AgencyProfile/AgencyProfile.mocks';
import { STRINGS } from '@/constants/strings';
import { NotificationProvider } from '@/providers/NotificationProvider';
import CreateAccountForm from './CreateAccountForm';

// The page fetches states on the server, so the screen is composed here with sample data
const meta = {
  title: 'screens/Create Account',
  component: CreateAccountForm,
  parameters: {
    layout: 'fullscreen',
  },
  argTypes: {
    getDistricts: { control: false },
  },
  args: {
    states: MOCK_STATES,
    getDistricts: fn(mockGetDistricts),
  },
  decorators: [
    withAppRouter,
    (Story) => (
      <NotificationProvider>
        <AuthLayout
          subtitle={STRINGS.AGENCY_ONBOARDING}
          bannerHeader={STRINGS.CREATE_ACCOUNT_BANNER_HEADER}
          bannerSubText={STRINGS.CREATE_ACCOUNT_BANNER_SUB_TEXT}
        >
          <Story />
        </AuthLayout>
      </NotificationProvider>
    ),
  ],
} satisfies Meta<typeof CreateAccountForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile1' } },
};

export const Tablet: Story = {
  globals: { viewport: { value: 'tablet' } },
};

export const Desktop: Story = {
  globals: { viewport: { value: 'desktop' } },
};
