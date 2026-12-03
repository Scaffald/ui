/**
 * Checkbox stories — every state, both sizes, both colours, in either theme
 * (toggle Theme in the toolbar). Scaffald/SaaS#1483.
 */

import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { Checkbox } from '../../../components/Checkbox'
import { Section, SpecimenRow, Stack, Panel } from '../Button/ControlsStoryKit'

const meta: Meta<typeof Checkbox> = {
  title: 'Components/Checkbox',
  component: Checkbox,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A 16/20px box whose unchecked edge clears 3:1, a teal fill when checked, `aria-checked="mixed"` when indeterminate. The box centres on the first line of its label. Focus ring on keyboard focus only.',
      },
    },
  },
  argTypes: {
    size: { control: 'select', options: ['sm', 'md'] },
    color: { control: 'select', options: ['primary', 'gray'] },
  },
}

export default meta
type Story = StoryObj<typeof Checkbox>

export const Default: Story = {
  args: { label: 'Email me when an applicant replies', checked: false },
  render: (args) => {
    const [checked, setChecked] = useState(!!args.checked)
    return <Checkbox {...args} checked={checked} onChange={setChecked} />
  },
}

const STATES: Array<{ label: string; props: Record<string, unknown> }> = [
  { label: 'Unchecked', props: { checked: false } },
  { label: 'Checked', props: { checked: true } },
  { label: 'Mixed', props: { checked: false, indeterminate: true } },
]

/** Rest, disabled and error for each value. */
export const States: Story = {
  render: () => (
    <Stack gap={24}>
      {STATES.map(({ label, props }) => (
        <SpecimenRow key={label} label={label}>
          <Checkbox {...props} label="Default" />
          <Checkbox {...props} label="Disabled" disabled />
          <Checkbox {...props} label="Error" error />
          <Checkbox {...props} accessibilityLabel={`${label} without label`} />
        </SpecimenRow>
      ))}
    </Stack>
  ),
}

export const SizesAndColors: Story = {
  render: () => (
    <Stack gap={24}>
      {(['sm', 'md'] as const).map((size) => (
        <SpecimenRow key={size} label={size}>
          <Checkbox size={size} checked label="Primary" />
          <Checkbox size={size} checked color="gray" label="Gray" />
          <Checkbox size={size} indeterminate label="Mixed" />
          <Checkbox size={size} checked={false} label="Off" />
        </SpecimenRow>
      ))}
    </Stack>
  ),
}

/** Helper text, error message and the optional marker; long labels wrap under themselves. */
export const WithHelperText: Story = {
  render: () => (
    <Panel width={420}>
      <Checkbox checked label="Share my profile with verified employers" helperText="Only your trade, region and years of experience." />
      <Checkbox
        checked={false}
        error
        errorMessage="Accept the terms to continue."
        label="I agree to the terms of service and the privacy policy for this account"
      />
      <Checkbox checked={false} optional label="Subscribe to the weekly digest" />
    </Panel>
  ),
}

export const SelectAll: Story = {
  render: () => {
    const [items, setItems] = useState([true, false, true])
    const all = items.every(Boolean)
    const some = items.some(Boolean) && !all
    return (
      <Section title="Indeterminate parent">
        <Checkbox
          label="All trades"
          checked={all}
          indeterminate={some}
          onChange={() => setItems(items.map(() => !all))}
        />
        <Stack gap={10}>
          {['Electrical', 'Plumbing', 'Carpentry'].map((name, i) => (
            <Checkbox
              key={name}
              label={name}
              checked={items[i]}
              onChange={(v) => setItems(items.map((x, j) => (j === i ? v : x)))}
              style={{ marginLeft: 28 }}
            />
          ))}
        </Stack>
      </Section>
    )
  },
}

export const KeyboardFocus: Story = {
  render: () => (
    <SpecimenRow>
      <Checkbox checked label="Focused from the keyboard" />
      <Checkbox checked={false} label="Next" />
    </SpecimenRow>
  ),
}
