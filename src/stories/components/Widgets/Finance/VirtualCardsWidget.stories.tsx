/**
 * VirtualCardsWidget stories (Finance widgets). One component per file: CSF reads only
 * the default export, so a second meta in the same file is silently ignored
 * and its stories render the first file's component (#1552).
 */

import type { Meta, StoryObj } from '@storybook/react'
import { VirtualCardsWidget } from '../../../../components/Widgets/Finance'

const VirtualCardsWidgetMeta = {
  title: 'Widgets/Finance/VirtualCardsWidget',
  component: VirtualCardsWidget,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof VirtualCardsWidget>

export default VirtualCardsWidgetMeta

export const VirtualCards: StoryObj<typeof VirtualCardsWidget> = {
  args: {
    cards: [
      { id: '1', name: 'Card 1', last4: '1234', balance: '$1,234.56', limit: '$5,000' },
      { id: '2', name: 'Card 2', last4: '5678', balance: '$2,345.67', limit: '$10,000' },
    ],
  },
}
