/**
 * ResponsiveSelect — a Dropdown-backed field on desktop, a sheet on phones
 * (below 800px). Check both the default viewport and the 390px phone shot.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { ResponsiveSelect } from '../../../components/ResponsiveSelect'
import { Cell, Section, Showcase } from '../FieldAnatomy/storyKit'

const options = [
  { value: 'draft', label: 'Draft' },
  { value: 'open', label: 'Open' },
  { value: 'paused', label: 'Paused' },
  { value: 'closed', label: 'Closed', disabled: true },
]

const meta: Meta<typeof ResponsiveSelect> = {
  title: 'Components/ResponsiveSelect',
  component: ResponsiveSelect,
  parameters: { layout: 'padded' },
}

export default meta
type Story = StoryObj<typeof ResponsiveSelect>

export const Default: Story = {
  render: () => {
    const [value, setValue] = useState<string>()
    return (
      <Showcase width={360}>
        <ResponsiveSelect
          label="Job status"
          required
          placeholder="Choose a status"
          options={options}
          value={value}
          onValueChange={setValue}
          helperText="Closed jobs stop taking applications."
        />
      </Showcase>
    )
  },
}

export const SizesAndStates: Story = {
  render: () => (
    <Showcase>
      <Section title="Sizes" row>
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <Cell key={size}>
            <ResponsiveSelect
              size={size}
              label={`Size ${size}`}
              placeholder="Choose"
              options={options}
              onValueChange={() => {}}
            />
          </Cell>
        ))}
      </Section>
      <Section title="States" row>
        <Cell>
          <ResponsiveSelect label="Placeholder" placeholder="Choose" options={options} onValueChange={() => {}} />
        </Cell>
        <Cell>
          <ResponsiveSelect label="Selected" value="open" options={options} onValueChange={() => {}} />
        </Cell>
        <Cell>
          <ResponsiveSelect
            label="Error"
            placeholder="Choose"
            options={options}
            onValueChange={() => {}}
            error="Pick a status"
          />
        </Cell>
        <Cell>
          <ResponsiveSelect label="Disabled" value="paused" options={options} onValueChange={() => {}} disabled />
        </Cell>
      </Section>
    </Showcase>
  ),
}
