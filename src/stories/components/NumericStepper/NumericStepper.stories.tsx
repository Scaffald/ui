/**
 * NumericStepper stories. Scaffald/SaaS#1483.
 */

import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { NumericStepper } from '../../../components/NumericStepper'
import { SpecimenRow, Stack } from '../Button/ControlsStoryKit'

const meta: Meta<typeof NumericStepper> = {
  title: 'Components/NumericStepper',
  component: NumericStepper,
  parameters: { layout: 'padded' },
}

export default meta
type Story = StoryObj<typeof NumericStepper>

export const Default: Story = {
  render: () => {
    const [n, setN] = useState(2)
    return <NumericStepper value={n} onChange={setN} min={0} max={10} accessibilityLabel="Openings" />
  },
}

export const Variants: Story = {
  render: () => {
    const [a, setA] = useState(3)
    const [b, setB] = useState(0)
    const [c, setC] = useState(10)
    return (
      <Stack>
        <SpecimenRow label="sm">
          <NumericStepper value={a} onChange={setA} min={0} max={10} accessibilityLabel="Openings" />
          <NumericStepper value={b} onChange={setB} min={0} max={10} accessibilityLabel="At minimum" />
          <NumericStepper value={c} onChange={setC} min={0} max={10} accessibilityLabel="At maximum" />
        </SpecimenRow>
        <SpecimenRow label="md">
          <NumericStepper size="md" value={a} onChange={setA} min={0} max={10} formatValue={(n) => `${n} seats`} accessibilityLabel="Seats" />
        </SpecimenRow>
        <SpecimenRow label="no value">
          <NumericStepper value={a} onChange={setA} showValue={false} accessibilityLabel="Zoom" />
        </SpecimenRow>
        <SpecimenRow label="disabled">
          <NumericStepper value={4} onChange={() => {}} disabled accessibilityLabel="Disabled" />
        </SpecimenRow>
      </Stack>
    )
  },
}
