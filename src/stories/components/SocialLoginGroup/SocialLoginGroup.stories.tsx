/**
 * SocialLoginGroup stories. Scaffald/SaaS#1483.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { SocialLoginGroup } from '../../../components/SocialLoginGroup'
import { Section } from '../Button/ControlsStoryKit'

const meta: Meta<typeof SocialLoginGroup> = {
  title: 'Components/SocialLoginGroup',
  component: SocialLoginGroup,
  parameters: { layout: 'padded' },
}

export default meta
type Story = StoryObj<typeof SocialLoginGroup>

export const Default: Story = {
  render: () => (
    <View style={{ maxWidth: 380, width: '100%' }}>
      <SocialLoginGroup onGooglePress={() => {}} onApplePress={() => {}} />
    </View>
  ),
}

export const Variants: Story = {
  render: () => (
    <View style={{ maxWidth: 380, width: '100%' }}>
      <Section title="Android (no Apple)">
        <SocialLoginGroup onGooglePress={() => {}} onApplePress={() => {}} showApple={false} />
      </Section>
      <Section title="Disabled until terms are accepted">
        <SocialLoginGroup onGooglePress={() => {}} onApplePress={() => {}} disabled />
      </Section>
    </View>
  ),
}
