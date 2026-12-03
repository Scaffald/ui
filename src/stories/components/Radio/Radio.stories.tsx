/**
 * Radio stories — every state, both sizes, the group, in either theme.
 * Scaffald/SaaS#1483.
 */

import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { Radio, RadioGroup } from '../../../components/Radio'
import { SpecimenRow, Stack, Panel } from '../Button/ControlsStoryKit'

const meta: Meta<typeof Radio> = {
  title: 'Components/Radio',
  component: Radio,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A 16/20px circle with a teal fill and a white dot when chosen. RadioGroup is a `radiogroup` named by its label. State reaches the DOM as aria-checked.',
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof Radio>

export const Default: Story = {
  args: { label: 'Hourly', checked: true },
}

export const States: Story = {
  render: () => (
    <Stack gap={24}>
      {[false, true].map((checked) => (
        <SpecimenRow key={String(checked)} label={checked ? 'Chosen' : 'Not chosen'}>
          <Radio checked={checked} label="Default" />
          <Radio checked={checked} label="Disabled" disabled />
          <Radio checked={checked} label="Error" error />
          <Radio checked={checked} color="gray" label="Gray" />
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
          <Radio size={size} checked label="Chosen" />
          <Radio size={size} checked={false} label="Not chosen" />
        </SpecimenRow>
      ))}
    </Stack>
  ),
}

const PAY = [
  { label: 'Hourly', value: 'hourly', helperText: 'Paid weekly against approved timesheets.' },
  { label: 'Day rate', value: 'day' },
  { label: 'Fixed price', value: 'fixed', helperText: 'Milestones agreed up front.' },
  { label: 'Salary', value: 'salary', disabled: true },
]

export const Group: Story = {
  render: () => {
    const [value, setValue] = useState<string | number>('hourly')
    return (
      <Panel width={420}>
        <RadioGroup label="How is this job paid?" value={value} onChange={setValue} options={PAY} />
      </Panel>
    )
  },
}

export const GroupHorizontal: Story = {
  render: () => {
    const [value, setValue] = useState<string | number>('day')
    return (
      <RadioGroup
        label="Pay"
        orientation="horizontal"
        gap={20}
        value={value}
        onChange={setValue}
        options={PAY.map(({ label, value }) => ({ label, value }))}
      />
    )
  },
}

export const WithError: Story = {
  render: () => (
    <Radio checked={false} error errorMessage="Choose how this job is paid." label="Hourly" />
  ),
}
