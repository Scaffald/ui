/**
 * CryptoSinglePriceWidget stories (Crypto widgets). One component per file: CSF reads only
 * the default export, so a second meta in the same file is silently ignored
 * and its stories render the first file's component (#1552).
 */

import type { Meta, StoryObj } from '@storybook/react'
import { CryptoSinglePriceWidget } from '../../../../components/Widgets/Crypto'

const CryptoSinglePriceWidgetMeta = {
  title: 'Widgets/Crypto/CryptoSinglePriceWidget',
  component: CryptoSinglePriceWidget,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof CryptoSinglePriceWidget>

export default CryptoSinglePriceWidgetMeta

export const CryptoSinglePrice: StoryObj<typeof CryptoSinglePriceWidget> = {
  args: {
    symbol: 'BTC',
    name: 'Bitcoin',
    price: 45000,
    change: '+5.2%',
    changeType: 'positive',
    chartData: [40000, 41000, 42000, 43000, 44000, 45000],
  },
}
