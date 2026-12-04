/**
 * BalanceWidget stories (Finance widgets). One component per file: CSF reads only
 * the default export, so a second meta in the same file is silently ignored
 * and its stories render the first file's component (#1552).
 */

import type { Meta, StoryObj } from '@storybook/react'
import { BalanceWidget } from '../../../../components/Widgets/Finance'

const BalanceWidgetMeta = {
  title: 'Widgets/Finance/BalanceWidget',
  component: BalanceWidget,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof BalanceWidget>

export default BalanceWidgetMeta
type BalanceWidgetStory = StoryObj<typeof BalanceWidget>

export const Balance01: BalanceWidgetStory = {
  args: {
    variant: 'Balance 01',
    title: 'Sales Revenue',
    amount: '5.632',
    changeValue: '+$23.53',
    changePeriod: 'this month',
    changeType: 'positive',
    chartData: [
      { value: 16, label: 'Jun' },
      { value: 36, label: 'Jul' },
      { value: 22, label: 'Aug' },
      { value: 6, label: 'Sep' },
    ],
  },
}

export const Balance02: BalanceWidgetStory = {
  args: {
    variant: 'Balance 02',
    title: 'Total Revenue',
    amount: '12,345',
    changeValue: '+$1,234',
    changePeriod: 'this month',
    changeType: 'positive',
  },
}

export const Balance03: BalanceWidgetStory = {
  args: {
    variant: 'Balance 03',
    title: 'Monthly Earnings',
    amount: '8,500',
    changeValue: '+$450',
    changePeriod: 'vs. last month',
    changeType: 'positive',
  },
}

export const Balance04Stock: BalanceWidgetStory = {
  args: {
    variant: 'Balance 04 (Stock)',
    title: 'Stock Value',
    amount: '25,000',
    changeValue: '-$500',
    changePeriod: 'today',
    changeType: 'negative',
  },
}
