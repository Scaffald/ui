/**
 * LargeBalanceWidget stories (Finance widgets). One component per file: CSF reads only
 * the default export, so a second meta in the same file is silently ignored
 * and its stories render the first file's component (#1552).
 */

import type { Meta, StoryObj } from '@storybook/react'
import { LargeBalanceWidget } from '../../../../components/Widgets/Finance'

const LargeBalanceWidgetMeta = {
  title: 'Widgets/Finance/LargeBalanceWidget',
  component: LargeBalanceWidget,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof LargeBalanceWidget>

export default LargeBalanceWidgetMeta

export const LargeBalance: StoryObj<typeof LargeBalanceWidget> = {
  args: {
    title: 'Total Balance',
    amount: '$50,000.00',
    change: '+$1,234.56',
    changeType: 'positive',
    chartData: [
      { value: 10, label: 'Jan' },
      { value: 20, label: 'Feb' },
      { value: 15, label: 'Mar' },
      { value: 30, label: 'Apr' },
      { value: 25, label: 'May' },
      { value: 40, label: 'Jun' },
    ],
  },
}
