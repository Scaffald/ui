/**
 * RichTextEditor — the plain-text fallback (the Tiptap editor lives behind the
 * `@scaffald/ui/rich-text-editor` entry and is passed as children).
 */

import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { RichTextEditor } from '../../../components/RichTextEditor'
import { Section, Showcase } from '../FieldAnatomy/storyKit'

const meta: Meta<typeof RichTextEditor> = {
  title: 'Components/RichTextEditor',
  component: RichTextEditor,
  parameters: { layout: 'padded' },
}

export default meta
type Story = StoryObj<typeof RichTextEditor>

export const States: Story = {
  render: () => {
    const [value, setValue] = useState('')
    return (
      <Showcase width={520}>
        <Section title="Default with counter">
          <RichTextEditor
            value={value}
            onChange={setValue}
            placeholder="Describe the role…"
            showCharacterCount
            maxLength={280}
          />
        </Section>
        <Section title="Error">
          <RichTextEditor value="Too short" minHeight={88} errorMessage="Write at least 50 characters" accessibilityLabel="Role description" />
        </Section>
        <Section title="Disabled">
          <RichTextEditor value="Published descriptions can't be edited." minHeight={88} disabled accessibilityLabel="Role description" />
        </Section>
      </Showcase>
    )
  },
}
