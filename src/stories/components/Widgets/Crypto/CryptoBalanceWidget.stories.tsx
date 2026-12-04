/**
 * CryptoBalanceWidget stories (Crypto widgets). One component per file: CSF reads only
 * the default export, so a second meta in the same file is silently ignored
 * and its stories render the first file's component (#1552).
 */

import type { Meta, StoryObj } from '@storybook/react'
import { CryptoBalanceWidget } from '../../../../components/Widgets/Crypto'

const CryptoBalanceWidgetMeta = {
  title: 'Widgets/Crypto/CryptoBalanceWidget',
  component: CryptoBalanceWidget,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof CryptoBalanceWidget>

export default CryptoBalanceWidgetMeta

export const CryptoBalance: StoryObj<typeof CryptoBalanceWidget> = {
  args: {
    symbol: 'BTC',
    balance: 0.5,
    balanceUSD: 22500,
  },
}
