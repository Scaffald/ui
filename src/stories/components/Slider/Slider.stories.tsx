/**
 * Slider stories — value, range, colours, tooltip positions and disabled, in
 * either theme. Each thumb is a keyboard-operable `slider` (arrows, Page
 * Up/Down, Home/End). Scaffald/SaaS#1483.
 */

import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { Slider } from '../../../components/Slider'
import { Section, Stack } from '../Button/ControlsStoryKit'

const meta: Meta<typeof Slider> = {
  title: 'Components/Slider',
  component: Slider,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A 4px track, a teal fill and a 20px white thumb with a hairline edge. The value tooltip is a small teal tag centred over the thumb.',
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof Slider>

const Frame = ({ children }: { children: React.ReactNode }) => (
  <View style={{ width: 420, paddingTop: 32, paddingHorizontal: 12 }}>{children}</View>
)

export const Default: Story = {
  render: () => {
    const [v, setV] = useState(40)
    return (
      <Frame>
        <Slider value={v} onValueChange={setV} accessibilityLabel="Travel radius" />
      </Frame>
    )
  },
}

export const Variants: Story = {
  render: () => (
    <Stack gap={8}>
      <Section title="Primary">
        <Frame>
          <Slider value={65} accessibilityLabel="Primary" />
        </Frame>
      </Section>
      <Section title="Gray">
        <Frame>
          <Slider value={30} color="gray" accessibilityLabel="Gray" />
        </Frame>
      </Section>
      <Section title="Range">
        <Frame>
          <Slider range={[25, 70]} accessibilityLabel="Hourly rate" />
        </Frame>
      </Section>
      <Section title="Tooltip below · no tooltip">
        <Frame>
          <Slider value={50} indicatorPosition="bottom" accessibilityLabel="Below" />
        </Frame>
        <Frame>
          <Slider value={80} showIndicator={false} accessibilityLabel="Hidden" />
        </Frame>
      </Section>
      <Section title="Disabled">
        <Frame>
          <Slider value={45} disabled accessibilityLabel="Disabled" />
        </Frame>
      </Section>
    </Stack>
  ),
}

export const Range: Story = {
  render: () => {
    const [r, setR] = useState<[number, number]>([30, 55])
    return (
      <Frame>
        <Slider range={r} onRangeChange={setR} min={15} max={95} accessibilityLabel="Hourly rate" />
      </Frame>
    )
  },
}

export const KeyboardFocus: Story = {
  render: () => (
    <Frame>
      <Slider value={50} accessibilityLabel="Focused from the keyboard" />
    </Frame>
  ),
}
