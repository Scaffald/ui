/**
 * CreditCardWidget stories (Finance widgets). One component per file: CSF reads only
 * the default export, so a second meta in the same file is silently ignored
 * and its stories render the first file's component (#1552).
 */

import type { Meta, StoryObj } from '@storybook/react'
import { CreditCardWidget } from '../../../../components/Widgets/Finance'

const CreditCardWidgetMeta = {
  title: 'Widgets/Finance/CreditCardWidget',
  component: CreditCardWidget,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof CreditCardWidget>

export default CreditCardWidgetMeta

export const CreditCard: StoryObj<typeof CreditCardWidget> = {
  args: {
    variant: 'Interactive - Credit Card',
    cardNumber: '1234',
    cardholderName: 'John Doe',
    balance: '$1,234.56',
  },
}

export const CreditCardWithLimit: StoryObj<typeof CreditCardWidget> = {
  args: {
    variant: 'Interactive - Credit Card - Limit On',
    cardNumber: '5678',
    cardholderName: 'Jane Smith',
    balance: '$5,678.90',
    limit: '$10,000',
  },
}
