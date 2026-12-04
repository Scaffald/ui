/**
 * CryptoStockWidget stories (Crypto widgets). One component per file: CSF reads only
 * the default export, so a second meta in the same file is silently ignored
 * and its stories render the first file's component (#1552).
 */

import type { Meta, StoryObj } from '@storybook/react'
import { CryptoStockWidget } from '../../../../components/Widgets/Crypto'

const CryptoStockWidgetMeta = {
  title: 'Widgets/Crypto/CryptoStockWidget',
  component: CryptoStockWidget,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof CryptoStockWidget>

export default CryptoStockWidgetMeta
type CryptoStockWidgetStory = StoryObj<typeof CryptoStockWidget>

export const Stock01: CryptoStockWidgetStory = {
  args: {
    variant: 'Crypto Stock 01',
    symbol: 'BTC',
    name: 'Bitcoin',
    price: 45000,
    change: '+5.2%',
    changeType: 'positive',
    chartData: [40000, 41000, 42000, 43000, 45000],
  },
}

export const Stock02: CryptoStockWidgetStory = {
  args: {
    variant: 'Crypto Stock 02',
    symbol: 'ETH',
    name: 'Ethereum',
    price: 2500,
    change: '-2.1%',
    changeType: 'negative',
  },
}
