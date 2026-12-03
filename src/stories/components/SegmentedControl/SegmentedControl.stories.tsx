/**
 * SegmentedControl stories — the prototype's bordered `.seg`, polished: hover
 * and press grounds, an inset keyboard ring, the tablist arrow-key pattern,
 * aria-selected on the DOM. (A unified segmented control is #1123, needs
 * design — this is the existing one.) Scaffald/SaaS#1483.
 */

import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { SegmentedControl } from '../../../components/SegmentedControl'
import { Section, Stack } from '../Button/ControlsStoryKit'

const meta: Meta<typeof SegmentedControl> = {
  title: 'Components/SegmentedControl',
  component: SegmentedControl,
  parameters: { layout: 'padded' },
}

export default meta
type Story = StoryObj<typeof SegmentedControl>

export const Default: Story = {
  render: () => {
    const [i, setI] = useState(1)
    return <SegmentedControl segments={['Day', 'Week', 'Month']} selectedIndex={i} onSelectionChange={setI} />
  },
}

export const Variants: Story = {
  render: () => {
    const [a, setA] = useState(0)
    const [b, setB] = useState(2)
    return (
      <Stack gap={8}>
        <Section title="Two options">
          <SegmentedControl segments={['Worker', 'Employer']} selectedIndex={a} onSelectionChange={setA} />
        </Section>
        <Section title="Long labels size to content">
          <SegmentedControl
            segments={['Create a job', 'Import from CSV', 'Duplicate']}
            selectedIndex={b}
            onSelectionChange={setB}
          />
        </Section>
        <Section title="Stretched to its container">
          <View style={{ width: 360 }}>
            <SegmentedControl
              segments={['Light', 'Dark', 'System']}
              selectedIndex={1}
              onSelectionChange={() => {}}
              style={{ alignSelf: 'stretch' }}
            />
          </View>
        </Section>
        <Section title="Disabled">
          <SegmentedControl segments={['On', 'Off']} selectedIndex={0} onSelectionChange={() => {}} disabled />
        </Section>
      </Stack>
    )
  },
}

export const KeyboardFocus: Story = {
  render: () => (
    <SegmentedControl segments={['Day', 'Week', 'Month']} selectedIndex={0} onSelectionChange={() => {}} />
  ),
}
