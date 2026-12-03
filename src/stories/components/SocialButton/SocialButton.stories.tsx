/**
 * SocialButton stories. Scaffald/SaaS#1483.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { SocialButton } from '../../../components/SocialButton'
import { SpecimenRow, Stack } from '../Button/ControlsStoryKit'

const meta: Meta<typeof SocialButton> = {
  title: 'Components/SocialButton',
  component: SocialButton,
  parameters: { layout: 'padded' },
}

export default meta
type Story = StoryObj<typeof SocialButton>

export const Variants: Story = {
  render: () => (
    <Stack>
      <View style={{ width: 360, gap: 12 }}>
        <SocialButton brand="google" fullWidth onPress={() => {}} />
        <SocialButton brand="apple" fullWidth onPress={() => {}} />
        <SocialButton brand="apple" buttonStyle="filled" fullWidth onPress={() => {}} />
        <SocialButton brand="google" fullWidth disabled />
        <SocialButton brand="google" fullWidth loading text="Signing in…" />
      </View>
      <SpecimenRow label="icon only">
        <SocialButton brand="google" iconOnly accessibilityLabel="Continue with Google" onPress={() => {}} />
        <SocialButton brand="apple" iconOnly accessibilityLabel="Continue with Apple" onPress={() => {}} />
        <SocialButton brand="apple" buttonStyle="filled" iconOnly accessibilityLabel="Continue with Apple" onPress={() => {}} />
      </SpecimenRow>
    </Stack>
  ),
}
