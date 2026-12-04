/**
 * EarningsWidget stories (Finance widgets). One component per file: CSF reads only
 * the default export, so a second meta in the same file is silently ignored
 * and its stories render the first file's component (#1552).
 */

import type { Meta, StoryObj } from '@storybook/react'
import { EarningsWidget } from '../../../../components/Widgets/Finance'

const EarningsWidgetMeta = {
  title: 'Widgets/Finance/EarningsWidget',
  component: EarningsWidget,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof EarningsWidget>

export default EarningsWidgetMeta

export const Earnings: StoryObj<typeof EarningsWidget> = {
  args: {
    totalEarnings: 10000,
    earningsData: [
      { label: 'Product A', value: 6000, color: '#3b82f6' },
      { label: 'Product B', value: 3000, color: '#10b981' },
      { label: 'Product C', value: 1000, color: '#f59e0b' },
    ],
  },
}
