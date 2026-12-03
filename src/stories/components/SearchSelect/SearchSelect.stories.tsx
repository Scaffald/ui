/**
 * SearchSelect — searchable single or multi select with grouped options.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { SearchSelect } from '../../../components/SearchSelect'
import { Cell, Section, Showcase } from '../FieldAnatomy/storyKit'

const options = [
  { value: 'osha10', label: 'OSHA 10', group: 'Safety' },
  { value: 'osha30', label: 'OSHA 30', group: 'Safety' },
  { value: 'cpr', label: 'CPR / First aid', group: 'Safety' },
  { value: 'forklift', label: 'Forklift', group: 'Equipment', description: 'Class I–V' },
  { value: 'boom', label: 'Boom lift', group: 'Equipment' },
  { value: 'crane', label: 'Crane operator', group: 'Equipment', disabled: true },
]

const meta: Meta<typeof SearchSelect> = {
  title: 'Components/SearchSelect',
  component: SearchSelect,
  parameters: { layout: 'padded' },
}

export default meta
type Story = StoryObj<typeof SearchSelect>

export const Default: Story = {
  render: () => {
    const [value, setValue] = useState<string | string[]>()
    return (
      <Showcase width={360}>
        <SearchSelect
          label="Certification"
          placeholder="Search certifications"
          options={options}
          value={value}
          onChange={setValue}
          helperText="Type to filter."
        />
      </Showcase>
    )
  },
}

export const Multiple: Story = {
  render: () => {
    const [value, setValue] = useState<string | string[]>(['osha30', 'forklift'])
    return (
      <Showcase width={360}>
        <SearchSelect label="Certifications" multiple options={options} value={value} onChange={setValue} />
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
            <SearchSelect size={size} label={`Size ${size}`} placeholder="Select…" options={options} />
          </Cell>
        ))}
      </Section>
      <Section title="States" row>
        <Cell>
          <SearchSelect label="Selected" value="osha30" options={options} />
        </Cell>
        <Cell>
          <SearchSelect label="Error" options={options} error errorMessage="Choose at least one" />
        </Cell>
        <Cell>
          <SearchSelect label="Loading" options={[]} loading />
        </Cell>
        <Cell>
          <SearchSelect label="Disabled" value="cpr" options={options} disabled />
        </Cell>
      </Section>
    </Showcase>
  ),
}
