/**
 * TradeControls stories. Scaffald/SaaS#1483.
 */

import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { TradeControls } from '../../../components/TradeControls'

const meta: Meta<typeof TradeControls> = {
  title: 'Components/TradeControls',
  component: TradeControls,
  parameters: { layout: 'padded' },
}

export default meta
type Story = StoryObj<typeof TradeControls>

const ASSET = { symbol: 'BTC', name: 'Bitcoin', price: 64250.5 }

export const Buy: Story = {
  render: () => {
    const [amount, setAmount] = useState('0.015')
    const [price, setPrice] = useState('64250.50')
    return (
      <View style={{ maxWidth: 380, width: '100%' }}>
        <TradeControls
          mode="buy"
          asset={ASSET}
          amount={amount}
          price={price}
          onAmountChange={setAmount}
          onPriceChange={setPrice}
          availableBalance={0.4821}
          availableBalanceUSD={30975.12}
        />
      </View>
    )
  },
}

export const SellEmpty: Story = {
  render: () => (
    <View style={{ maxWidth: 380, width: '100%' }}>
      <TradeControls mode="sell" asset={ASSET} availableBalance={0.4821} />
    </View>
  ),
}
