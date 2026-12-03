/**
 * AvatarImagePicker — empty, filled and disabled.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { AvatarImagePicker } from '../../../components/ImagePicker'
import { Section, Showcase } from '../FieldAnatomy/storyKit'

const meta: Meta<typeof AvatarImagePicker> = {
  title: 'Components/ImagePicker',
  component: AvatarImagePicker,
  parameters: { layout: 'padded' },
}

export default meta
type Story = StoryObj<typeof AvatarImagePicker>

// A tiny inline SVG so the filled state renders offline.
const AVATAR =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" fill="#1d7282"/><text x="48" y="60" font-family="sans-serif" font-size="36" fill="white" text-anchor="middle">JR</text></svg>'
  )

export const States: Story = {
  render: () => {
    const [value, setValue] = useState('')
    return (
      <Showcase width={520}>
        <Section title="Empty">
          <AvatarImagePicker value={value} onImageSelect={setValue} placeholder="Add photo" />
        </Section>
        <Section title="Filled">
          <AvatarImagePicker value={AVATAR} onImageSelect={() => {}} />
        </Section>
        <Section title="Disabled">
          <AvatarImagePicker onImageSelect={() => {}} disabled size={64} />
        </Section>
      </Showcase>
    )
  },
}
