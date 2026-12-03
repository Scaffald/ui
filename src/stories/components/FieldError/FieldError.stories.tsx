/**
 * FieldError — an error line that renders nothing without a message.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { FieldError } from '../../../components/FieldError'
import { Section, Showcase } from '../FieldAnatomy/storyKit'

const meta: Meta<typeof FieldError> = {
  title: 'Components/FieldError',
  component: FieldError,
  parameters: { layout: 'padded' },
}

export default meta
type Story = StoryObj<typeof FieldError>

export const Default: Story = {
  render: () => (
    <Showcase width={420}>
      <Section title="With icon (default)">
        <FieldError message="This field is required." />
      </Section>
      <Section title="Without icon">
        <FieldError message="Choose a date after the start date." showIcon={false} />
      </Section>
      <Section title="No message renders nothing">
        <FieldError message={undefined} />
      </Section>
    </Showcase>
  ),
}
