/**
 * TransactionsWidget stories (Finance widgets). One component per file: CSF reads only
 * the default export, so a second meta in the same file is silently ignored
 * and its stories render the first file's component (#1552).
 */

import type { Meta, StoryObj } from '@storybook/react'
import { TransactionsWidget } from '../../../../components/Widgets/Finance'

const TransactionsWidgetMeta = {
  title: 'Widgets/Finance/TransactionsWidget',
  component: TransactionsWidget,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof TransactionsWidget>

export default TransactionsWidgetMeta

export const Transactions: StoryObj<typeof TransactionsWidget> = {
  args: {
    transactions: [
      { id: '1', description: 'Coffee Shop', amount: -5.5, date: 'Today', category: 'Food' },
      { id: '2', description: 'Salary Deposit', amount: 5000, date: 'Yesterday', category: 'Income' },
      { id: '3', description: 'Grocery Store', amount: -85.25, date: '2 days ago', category: 'Shopping' },
    ],
  },
}
