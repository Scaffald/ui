/**
 * PasswordStrength — meter and requirement checklist, alone and under an Input.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { PasswordStrength } from '../../../components/PasswordStrength'
import { Input, PasswordInput } from '../../../components/Input'
import { Section, Showcase } from '../FieldAnatomy/storyKit'

const meta: Meta<typeof PasswordStrength> = {
  title: 'Components/PasswordStrength',
  component: PasswordStrength,
  parameters: { layout: 'padded' },
}

export default meta
type Story = StoryObj<typeof PasswordStrength>

const requirements = [
  { label: 'At least 8 characters', met: true },
  { label: 'One uppercase letter', met: true },
  { label: 'One number', met: false },
  { label: 'One symbol', met: false },
]

export const Levels: Story = {
  render: () => (
    <Showcase width={360}>
      <Section title="Bar">
        <PasswordStrength strength="too-weak" />
        <PasswordStrength strength="weak" />
        <PasswordStrength strength="good" />
        <PasswordStrength strength="strong" />
      </Section>
      <Section title="Checklist">
        <PasswordStrength variant="checklist" requirements={requirements} />
      </Section>
    </Showcase>
  ),
}

export const UnderAnInput: Story = {
  render: () => (
    <Showcase width={360}>
      <PasswordInput label="New password" value="Hunter22" showPasswordStrength passwordStrength="good" />
      <Input
        label="New password"
        value="hunter"
        secureTextEntry
        showPasswordStrength
        passwordRequirements={requirements}
      />
    </Showcase>
  ),
}
