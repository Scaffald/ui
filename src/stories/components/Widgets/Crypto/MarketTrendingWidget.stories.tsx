/**
 * MarketTrendingWidget stories (Crypto widgets). One component per file: CSF reads only
 * the default export, so a second meta in the same file is silently ignored
 * and its stories render the first file's component (#1552).
 */

import type { Meta, StoryObj } from '@storybook/react'
import { MarketTrendingWidget } from '../../../../components/Widgets/Crypto'

const MarketTrendingWidgetMeta = {
  title: 'Widgets/Crypto/MarketTrendingWidget',
  component: MarketTrendingWidget,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof MarketTrendingWidget>

export default MarketTrendingWidgetMeta

export const MarketTrending: StoryObj<typeof MarketTrendingWidget> = {
  args: {
    cryptocurrencies: [
      { symbol: 'BTC', name: 'Bitcoin', price: 45000, change: '+5.2%', changeType: 'positive' },
      { symbol: 'ETH', name: 'Ethereum', price: 2500, change: '+2.1%', changeType: 'positive' },
      { symbol: 'SOL', name: 'Solana', price: 100, change: '-1.5%', changeType: 'negative' },
    ],
  },
}
