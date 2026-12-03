/**
 * Field anatomy — one form column built from every field-shaped control, so
 * the shared label, box, height, radius, focus ring and helper/error text can
 * be checked side by side in both themes.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import { Search } from 'lucide-react-native'
import { Input, TextArea } from '../../../components/Input'
import { ResponsiveSelect } from '../../../components/ResponsiveSelect'
import { SearchSelect } from '../../../components/SearchSelect'
import { PhoneNumberInput } from '../../../components/PhoneNumberInput'
import { Dropdown, DropdownItem } from '../../../components/Dropdown'
import { InputLabel } from '../../../components/Input/InputLabel'
import { FormField } from '../../../components/Form'
import { Button } from '../../../components/Button'
import { spacing } from '../../../tokens/spacing'
import { Cell, Section, Showcase } from './storyKit'

const meta: Meta = {
  title: 'Components/Field Anatomy',
  parameters: { layout: 'padded' },
}

export default meta
type Story = StoryObj

const trades = [
  { value: 'carpenter', label: 'Carpenter' },
  { value: 'electrician', label: 'Electrician' },
  { value: 'plumber', label: 'Plumber' },
]

/** A real form column: every control lines up on one rhythm. */
export const FormColumn: Story = {
  render: () => {
    const [trade, setTrade] = useState<string>()
    const [skills, setSkills] = useState<string | string[]>([])
    const [phone, setPhone] = useState('')
    return (
      <Showcase width={420}>
        <Section title="Mixed controls in one column">
          <Input label="Full name" placeholder="Jordan Reyes" required />
          <Input label="Email" placeholder="you@company.com" helperText="We'll send the offer here." />
          <ResponsiveSelect
            label="Trade"
            required
            placeholder="Select a trade"
            options={trades}
            value={trade}
            onValueChange={setTrade}
            helperText="Pick the one you're hired for."
          />
          <SearchSelect
            label="Certifications"
            placeholder="Add certifications"
            multiple
            options={[
              { value: 'osha10', label: 'OSHA 10' },
              { value: 'osha30', label: 'OSHA 30' },
              { value: 'forklift', label: 'Forklift' },
            ]}
            value={skills}
            onChange={setSkills}
          />
          <PhoneNumberInput label="Mobile" value={phone} onChange={setPhone} />
          <TextArea label="Notes" rows={3} placeholder="Anything else?" />
          <View style={{ flexDirection: 'row', gap: spacing[8], justifyContent: 'flex-end' }}>
            <Button variant="outline" color="gray" size="sm">
              Cancel
            </Button>
            <Button variant="filled" color="primary" size="sm">
              Save
            </Button>
          </View>
        </Section>
      </Showcase>
    )
  },
}

/** The same states across the text field and the select triggers. */
export const StateMatrix: Story = {
  render: () => (
    <Showcase width={760}>
      {(
        [
          ['Default', {}],
          ['Focused / open', { focused: true }],
          ['Error', { error: true }],
          ['Disabled', { disabled: true }],
        ] as const
      ).map(([title, s]) => {
        const st = s as { focused?: boolean; error?: boolean; disabled?: boolean }
        return (
          <Section key={title} title={title} row>
            <Cell>
              <Input
                label="Input"
                value="Electrician"
                state={st.focused ? 'focused' : undefined}
                error={st.error}
                errorMessage={st.error ? 'Required' : undefined}
                disabled={st.disabled}
              />
            </Cell>
            <Cell>
              <View style={{ gap: 6 }}>
                <InputLabel type={st.disabled ? 'disabled' : 'default'}>Dropdown (field)</InputLabel>
                <Dropdown
                  variant="field"
                  trigger="Electrician"
                  error={st.error}
                  disabled={st.disabled}
                  position="bottom-left"
                >
                  <DropdownItem>Electrician</DropdownItem>
                </Dropdown>
              </View>
            </Cell>
            <Cell>
              <ResponsiveSelect
                label="ResponsiveSelect"
                value="electrician"
                options={trades}
                onValueChange={() => {}}
                error={st.error ? 'Required' : undefined}
                disabled={st.disabled}
              />
            </Cell>
          </Section>
        )
      })}
    </Showcase>
  ),
}

/** Sizes line up with buttons of the matching size. */
export const SizesWithButtons: Story = {
  render: () => (
    <Showcase width={760}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Section key={size} title={`size="${size}"`} row style={{ alignItems: 'flex-end' }}>
          <Cell width={240}>
            <Input size={size} label="Search" placeholder="Search jobs" iconStart={Search} />
          </Cell>
          <Cell width={200}>
            <ResponsiveSelect
              size={size}
              label="Status"
              placeholder="Any status"
              options={[{ value: 'open', label: 'Open' }]}
              onValueChange={() => {}}
            />
          </Cell>
          <Button variant="filled" color="primary" size={size === 'lg' ? 'md' : size}>
            Apply
          </Button>
        </Section>
      ))}
    </Showcase>
  ),
}

/** FormField wraps any control in the same label/helper anatomy. */
export const FormFieldWrapper: Story = {
  render: () => (
    <Showcase width={420}>
      <Section title="FormField around a custom control">
        <FormField label="Start date" helperText="First day on site." required>
          <Input placeholder="MM / DD / YYYY" />
        </FormField>
        <FormField label="Crew size" error="Must be at least 1">
          <Input value="0" error keyboardType="number-pad" />
        </FormField>
        <FormField label="Region" disabled helperText="Set by your organization">
          <Input value="Midwest" disabled />
        </FormField>
      </Section>
    </Showcase>
  ),
}
