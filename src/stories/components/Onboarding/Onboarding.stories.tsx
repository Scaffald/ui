/**
 * Onboarding — full-bleed intro steps over imagery. The step content and
 * controls take an `overlay` tone (light or dark) that follows the image
 * behind them, not the app theme, so both overlays are shown here.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { Briefcase, Users } from 'lucide-react-native'
import { StyleSheet, View } from 'react-native'
import { OnboardingControls, OnboardingStepContent } from '../../../components/Onboarding'
import { colors } from '../../../tokens/colors'

const meta = {
  title: 'Components/Onboarding',
  component: OnboardingStepContent,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: {
    icon: Briefcase,
    title: 'Find work near you',
    description: 'Jobs from contractors in your trade, sorted by distance and pay.',
  },
} satisfies Meta<typeof OnboardingStepContent>

export default meta
type Story = StoryObj<typeof meta>

export const Overlays: Story = {
  render: () => (
    <View style={styles.row}>
      <View style={[styles.frame, { backgroundColor: colors.gray[100] }]}>
        <OnboardingStepContent
          theme="light"
          icon={Briefcase}
          title="Find work near you"
          description="Jobs from contractors in your trade, sorted by distance and pay."
        />
        <OnboardingControls currentIdx={0} stepsCount={3} onChange={() => {}} overlay="light" />
      </View>
      <View style={[styles.frame, { backgroundColor: colors.gray[900] }]}>
        <OnboardingStepContent
          theme="dark"
          icon={Users}
          title="Bring your crew"
          description="Invite the people you already work with."
        />
        <OnboardingControls currentIdx={2} stepsCount={3} onChange={() => {}} overlay="dark" />
      </View>
    </View>
  ),
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  frame: { width: 360, height: 560, borderRadius: 7, padding: 24, justifyContent: 'space-between' },
})
