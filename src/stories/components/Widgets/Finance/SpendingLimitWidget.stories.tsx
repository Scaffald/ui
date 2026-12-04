/**
 * SpendingLimitWidget stories (Finance widgets). One component per file: CSF reads only
 * the default export, so a second meta in the same file is silently ignored
 * and its stories render the first file's component (#1552).
 */

import type { Meta, StoryObj } from '@storybook/react'
import { SpendingLimitWidget } from '../../../../components/Widgets/Finance'

const SpendingLimitWidgetMeta = {
  title: 'Widgets/Finance/SpendingLimitWidget',
  component: SpendingLimitWidget,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof SpendingLimitWidget>

export default SpendingLimitWidgetMeta

export const SpendingLimit01: StoryObj<typeof SpendingLimitWidget> = {
  args: {
    variant: 'Spending Limit 01',
    limit: 10000,
    used: 7500,
    remaining: 2500,
  },
}
