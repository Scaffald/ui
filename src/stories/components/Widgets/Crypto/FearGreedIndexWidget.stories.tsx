/**
 * FearGreedIndexWidget stories (Crypto widgets). One component per file: CSF reads only
 * the default export, so a second meta in the same file is silently ignored
 * and its stories render the first file's component (#1552).
 */

import type { Meta, StoryObj } from '@storybook/react'
import { FearGreedIndexWidget } from '../../../../components/Widgets/Crypto'

const FearGreedIndexWidgetMeta = {
  title: 'Widgets/Crypto/FearGreedIndexWidget',
  component: FearGreedIndexWidget,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof FearGreedIndexWidget>

export default FearGreedIndexWidgetMeta

export const FearGreedIndex: StoryObj<typeof FearGreedIndexWidget> = {
  args: {
    value: 45,
    label: 'Fear',
  },
}

export const FearGreedExtremeGreed: StoryObj<typeof FearGreedIndexWidget> = {
  args: {
    value: 85,
    label: 'Extreme Greed',
  },
}

export const FearGreedNeutral: StoryObj<typeof FearGreedIndexWidget> = {
  args: {
    value: 50,
    label: 'Neutral',
  },
}
