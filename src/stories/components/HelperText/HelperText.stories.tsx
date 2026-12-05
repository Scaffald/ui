/**
 * HelperText — the message line under a field.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { HelperText } from '../../../components/HelperText'
import { InputHelperText } from '../../../components/Input'
import { Section, Showcase } from '../FieldAnatomy/storyKit'

const meta: Meta<typeof HelperText> = {
  title: 'Components/HelperText',
  component: HelperText,
  parameters: { layout: 'padded' },
}

export default meta
type Story = StoryObj<typeof HelperText>

export const Types: Story = {
  render: () => (
    <Showcase width={420}>
      <Section
        title="Without icon"
        note="type='disabled' reads like the default: the line under a locked field explains the lock, so it keeps its contrast"
      >
        <HelperText>Shown on your public profile.</HelperText>
        <HelperText type="warning">This changes your login email too.</HelperText>
        <HelperText type="error">Enter a valid email address.</HelperText>
        <HelperText type="disabled">Managed by your organization.</HelperText>
      </Section>
      <Section title="With icon">
        <HelperText showIcon>Shown on your public profile.</HelperText>
        <HelperText type="warning" showIcon>
          This changes your login email too.
        </HelperText>
        <HelperText type="error" showIcon>
          Enter a valid email address.
        </HelperText>
        <InputHelperText type="error" showIcon>
          A long message wraps under its own text and the icon stays on the first line, so a paragraph of guidance still reads cleanly.
        </InputHelperText>
      </Section>
    </Showcase>
  ),
}
