/**
 * Stepper stories — completed / current / next, both colours, descriptions,
 * interactive and wrapping, in either theme. Scaffald/SaaS#1483.
 */

import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { Stepper } from '../../../components/Stepper'
import { Section, Stack } from '../Button/ControlsStoryKit'

const meta: Meta<typeof Stepper> = {
  title: 'Components/Stepper',
  component: Stepper,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Completed steps are a teal disc with a check, the current step a teal ring with `aria-current="step"`, upcoming steps a hairline ring. Rows wrap on narrow screens.',
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof Stepper>

const STEPS = [
  { label: 'Trade', description: 'What you do' },
  { label: 'Experience', description: 'Where you have worked' },
  { label: 'Certifications', description: 'Tickets and licences' },
  { label: 'Availability', description: 'When you can start' },
  { label: 'Review', description: 'Check and publish' },
]

export const Default: Story = {
  args: { steps: STEPS, currentStep: 2 },
}

export const Variants: Story = {
  render: () => (
    <Stack gap={8}>
      <Section title="Primary">
        <Stepper steps={STEPS} currentStep={2} />
      </Section>
      <Section title="Gray">
        <Stepper steps={STEPS} currentStep={2} color="gray" />
      </Section>
      <Section title="With descriptions">
        <Stepper steps={STEPS} currentStep={1} showDescription />
      </Section>
      <Section title="First and last">
        <Stack gap={12}>
          <Stepper steps={STEPS.slice(0, 3)} currentStep={0} />
          <Stepper steps={STEPS.slice(0, 3)} currentStep={2} />
        </Stack>
      </Section>
      <Section title="Disabled step">
        <Stepper
          steps={STEPS.map((s, i) => (i === 3 ? { ...s, disabled: true } : s))}
          currentStep={1}
          interactive
        />
      </Section>
    </Stack>
  ),
}

export const Interactive: Story = {
  render: () => {
    const [step, setStep] = useState(1)
    return <Stepper steps={STEPS} currentStep={step} interactive onStepPress={setStep} />
  },
}

export const KeyboardFocus: Story = {
  render: () => <Stepper steps={STEPS} currentStep={2} interactive onStepPress={() => {}} />,
}
