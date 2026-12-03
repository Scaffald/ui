/**
 * ToolbarSearchBar — the compact (sm) search field used in toolbars.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { ToolbarSearchBar } from '../../../components/ToolbarSearchBar'
import { Section, Showcase } from '../FieldAnatomy/storyKit'

const meta: Meta<typeof ToolbarSearchBar> = {
  title: 'Components/ToolbarSearchBar',
  component: ToolbarSearchBar,
  parameters: { layout: 'padded' },
}

export default meta
type Story = StoryObj<typeof ToolbarSearchBar>

export const States: Story = {
  render: () => {
    const [value, setValue] = useState('')
    return (
      <Showcase width={420}>
        <Section title="Empty (microphone)">
          <ToolbarSearchBar value={value} onChangeText={setValue} placeholder="Search candidates" />
        </Section>
        <Section title="With value (clear button)">
          <ToolbarSearchBar value="electrician" onChangeText={() => {}} />
        </Section>
        <Section title="No microphone">
          <ToolbarSearchBar showMicrophone={false} placeholder="Search jobs" />
        </Section>
      </Showcase>
    )
  },
}
