/**
 * AppStoreButton stories. Scaffald/SaaS#1483.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { AppStoreButton } from '../../../components/AppStoreButton'
import { SpecimenRow, Stack } from '../Button/ControlsStoryKit'

const meta: Meta<typeof AppStoreButton> = {
  title: 'Components/AppStoreButton',
  component: AppStoreButton,
  parameters: { layout: 'padded' },
}

export default meta
type Story = StoryObj<typeof AppStoreButton>

const STORES = ['appStore', 'googlePlay', 'galaxyStore', 'microsoft', 'amazonAppstore', 'fDroid'] as const

export const Variants: Story = {
  render: () => (
    <Stack>
      <SpecimenRow label="filled">
        {STORES.map((s) => (
          <AppStoreButton key={s} store={s} onPress={() => {}} />
        ))}
      </SpecimenRow>
      <SpecimenRow label="outline">
        {STORES.map((s) => (
          <AppStoreButton key={s} store={s} variant="outline" onPress={() => {}} />
        ))}
      </SpecimenRow>
      <SpecimenRow label="disabled">
        <AppStoreButton store="appStore" disabled />
        <AppStoreButton store="googlePlay" variant="outline" disabled />
      </SpecimenRow>
    </Stack>
  ),
}
