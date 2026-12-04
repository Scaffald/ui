/**
 * CurrencyConverterWidget stories (Finance widgets). One component per file: CSF reads only
 * the default export, so a second meta in the same file is silently ignored
 * and its stories render the first file's component (#1552).
 */

import type { Meta, StoryObj } from '@storybook/react'
import { CurrencyConverterWidget } from '../../../../components/Widgets/Finance'

const CurrencyConverterWidgetMeta = {
  title: 'Widgets/Finance/CurrencyConverterWidget',
  component: CurrencyConverterWidget,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof CurrencyConverterWidget>

export default CurrencyConverterWidgetMeta

export const CurrencyConverter: StoryObj<typeof CurrencyConverterWidget> = {
  args: {
    fromCurrency: 'USD',
    toCurrency: 'EUR',
    amount: '100',
    convertedAmount: '85.50',
    exchangeRate: 0.855,
  },
}
