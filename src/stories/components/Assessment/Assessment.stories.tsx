/**
 * Assessment — header, progress, option cards and trait scores for a
 * step-by-step questionnaire.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { Hammer, HardHat, Ruler } from 'lucide-react-native'
import { StyleSheet, View } from 'react-native'
import {
  AssessmentHeader,
  AssessmentOptionCard,
  AssessmentProgressBar,
  TraitScoreCard,
} from '../../../components/Assessment'

const meta = {
  title: 'Components/Assessment',
  component: AssessmentOptionCard,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { label: 'I prefer working outdoors', isSelected: false, onPress: () => {} },
  decorators: [
    (Story) => (
      <View style={{ maxWidth: 480 }}>
        <Story />
      </View>
    ),
  ],
} satisfies Meta<typeof AssessmentOptionCard>

export default meta
type Story = StoryObj<typeof meta>

const OPTIONS = ['Strongly agree', 'Agree', 'Neutral', 'Disagree', 'Strongly disagree']

export const Step: Story = {
  render: () => {
    const [selected, setSelected] = useState<number | null>(1)
    return (
      <View style={styles.stack}>
        <AssessmentProgressBar value={40} />
        <AssessmentHeader
          category="Work style"
          title="I like to plan the whole job before I start"
          subtitle="Question 4 of 10"
        />
        <View style={styles.options}>
          {OPTIONS.map((label, i) => (
            <AssessmentOptionCard
              key={label}
              index={i}
              label={label}
              isSelected={selected === i}
              onPress={() => setSelected(i)}
            />
          ))}
        </View>
      </View>
    )
  },
}

export const OptionStates: Story = {
  render: () => (
    <View style={styles.options}>
      <AssessmentOptionCard label="Resting" isSelected={false} onPress={() => {}} />
      <AssessmentOptionCard label="Selected" isSelected onPress={() => {}} />
      <AssessmentOptionCard label="Disabled" isSelected={false} disabled onPress={() => {}} />
    </View>
  ),
}

export const Progress: Story = {
  render: () => (
    <View style={styles.stack}>
      <AssessmentProgressBar value={0} animated={false} />
      <AssessmentProgressBar value={35} animated={false} />
      <AssessmentProgressBar value={100} animated={false} />
    </View>
  ),
}

export const TraitScores: Story = {
  render: () => (
    <View style={styles.options}>
      <TraitScoreCard trait="Planning" score={82} icon={Ruler} animationDelay={0} />
      <TraitScoreCard trait="Hands-on" score={64} icon={Hammer} animationDelay={0} />
      <TraitScoreCard trait="Safety focus" score={91} icon={HardHat} animationDelay={0} />
    </View>
  ),
}

const styles = StyleSheet.create({
  stack: { gap: 16 },
  options: { gap: 8 },
})
