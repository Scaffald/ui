/**
 * SubscriptionsWidget stories (Finance widgets). One component per file: CSF reads only
 * the default export, so a second meta in the same file is silently ignored
 * and its stories render the first file's component (#1552).
 */

import type { Meta, StoryObj } from '@storybook/react'
import { SubscriptionsWidget } from '../../../../components/Widgets/Finance'

const SubscriptionsWidgetMeta = {
  title: 'Widgets/Finance/SubscriptionsWidget',
  component: SubscriptionsWidget,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof SubscriptionsWidget>

export default SubscriptionsWidgetMeta

export const Subscriptions: StoryObj<typeof SubscriptionsWidget> = {
  args: {
    totalMonthly: 45.97,
    subscriptions: [
      { id: '1', name: 'Netflix', amount: 15.99, period: 'month', status: 'active' },
      { id: '2', name: 'Spotify', amount: 9.99, period: 'month', status: 'active' },
      { id: '3', name: 'Adobe Creative Cloud', amount: 19.99, period: 'month', status: 'active' },
    ],
  },
}
