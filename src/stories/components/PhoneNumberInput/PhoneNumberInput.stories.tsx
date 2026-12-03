/**
 * PhoneNumberInput — a country select and the number as one field pair.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { PhoneNumberInput } from '../../../components/PhoneNumberInput'
import { Section, Showcase } from '../FieldAnatomy/storyKit'

const meta: Meta<typeof PhoneNumberInput> = {
  title: 'Components/PhoneNumberInput',
  component: PhoneNumberInput,
  parameters: { layout: 'padded' },
}

export default meta
type Story = StoryObj<typeof PhoneNumberInput>

export const Default: Story = {
  render: () => {
    const [value, setValue] = useState('')
    return (
      <Showcase width={400}>
        <PhoneNumberInput
          label="Mobile number"
          required
          value={value}
          onChange={setValue}
          helperText="We text shift reminders to this number."
        />
      </Showcase>
    )
  },
}

export const States: Story = {
  render: () => (
    <Showcase width={400}>
      <Section title="Filled">
        <PhoneNumberInput label="Mobile" value="+1 555 010 2030" />
      </Section>
      <Section title="Error">
        <PhoneNumberInput label="Mobile" value="+1 555" error="Enter a full phone number" />
      </Section>
      <Section title="Disabled">
        <PhoneNumberInput label="Mobile" value="+44 20 7946 0000" disabled />
      </Section>
      <Section title="Sizes">
        <PhoneNumberInput label="Small" size="sm" />
        <PhoneNumberInput label="Large" size="lg" />
      </Section>
    </Showcase>
  ),
}
