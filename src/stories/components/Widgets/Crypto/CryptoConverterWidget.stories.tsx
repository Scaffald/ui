/**
 * CryptoConverterWidget stories (Crypto widgets). One component per file: CSF reads only
 * the default export, so a second meta in the same file is silently ignored
 * and its stories render the first file's component (#1552).
 */

import type { Meta, StoryObj } from '@storybook/react'
import { CryptoConverterWidget } from '../../../../components/Widgets/Crypto'

const CryptoConverterWidgetMeta = {
  title: 'Widgets/Crypto/CryptoConverterWidget',
  component: CryptoConverterWidget,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof CryptoConverterWidget>

export default CryptoConverterWidgetMeta

export const CryptoConverter: StoryObj<typeof CryptoConverterWidget> = {
  args: {
    fromSymbol: 'BTC',
    toSymbol: 'ETH',
    amount: '1',
    convertedAmount: '15.5',
    exchangeRate: 15.5,
  },
}
