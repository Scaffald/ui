/**
 * Toggle (switch) stories — off/on × rest/disabled × colour × size, in
 * either theme. Scaffald/SaaS#1483.
 */

import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { Toggle } from '../../../components/Toggle'
import { SpecimenRow, Stack, Panel } from '../Button/ControlsStoryKit'

const meta: Meta<typeof Toggle> = {
  title: 'Components/Toggle',
  component: Toggle,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A `switch`. Off is a neutral track that holds the white thumb in both themes; on is the teal accent fill. Disabled keeps its shape (no fade to the page colour). The thumb slides on a spring that respects reduced motion.',
      },
    },
  },
  argTypes: {
    size: { control: 'select', options: ['sm', 'md'] },
    color: { control: 'select', options: ['primary', 'gray', 'red-green'] },
  },
}

export default meta
type Story = StoryObj<typeof Toggle>

export const Default: Story = {
  args: { label: 'Show my rate on my profile' },
  render: (args) => {
    const [on, setOn] = useState(true)
    return <Toggle {...args} checked={on} onChange={setOn} />
  },
}

export const States: Story = {
  render: () => (
    <Stack gap={24}>
      {[false, true].map((checked) => (
        <SpecimenRow key={String(checked)} label={checked ? 'On' : 'Off'}>
          <Toggle checked={checked} label="Default" />
          <Toggle checked={checked} label="Disabled" disabled />
          <Toggle checked={checked} color="gray" label="Gray" />
          <Toggle checked={checked} color="red-green" label="Status" />
        </SpecimenRow>
      ))}
    </Stack>
  ),
}

export const Sizes: Story = {
  render: () => (
    <Stack gap={24}>
      {(['sm', 'md'] as const).map((size) => (
        <SpecimenRow key={size} label={size}>
          <Toggle size={size} checked label="On" />
          <Toggle size={size} checked={false} label="Off" />
          <Toggle size={size} checked accessibilityLabel="Without label" />
        </SpecimenRow>
      ))}
    </Stack>
  ),
}

export const InASettingsPanel: Story = {
  render: () => {
    const [a, setA] = useState(true)
    const [b, setB] = useState(false)
    return (
      <Panel width={440}>
        <Toggle checked={a} onChange={setA} label="New applicant alerts" helperText="A push notification when someone applies to your job." />
        <Toggle checked={b} onChange={setB} label="Weekly summary" helperText="Every Monday at 7am, local time." optional />
        <Toggle checked={false} error errorMessage="Verify your phone number to turn on SMS." label="SMS alerts" />
      </Panel>
    )
  },
}

export const KeyboardFocus: Story = {
  render: () => (
    <SpecimenRow>
      <Toggle checked label="Focused from the keyboard" />
      <Toggle checked={false} label="Next" />
    </SpecimenRow>
  ),
}
