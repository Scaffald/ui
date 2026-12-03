/**
 * ScrollArea — a themed scroll container (thin, theme-coloured scrollbar on web).
 */

import type { Meta, StoryObj } from '@storybook/react'
import { ScrollArea } from '../../../components/ScrollArea'
import { StoryBlock, StoryFrame, StorySection, StoryStack } from '../Layout/storyKit'

const meta: Meta<typeof ScrollArea> = {
  title: 'Components/ScrollArea',
  component: ScrollArea,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof ScrollArea>

const rows = Array.from({ length: 16 }, (_, i) => `Daily log ${i + 1}`)

export const Vertical: Story = {
  render: () => (
    <StorySection title='direction="vertical" maxHeight={240}'>
      <StoryFrame padded={false} style={{ maxWidth: 420 }}>
        <ScrollArea maxHeight={240} padding={12} contentGap={8}>
          {rows.map((r) => (
            <StoryBlock key={r} label={r} tone="subtle" />
          ))}
        </ScrollArea>
      </StoryFrame>
    </StorySection>
  ),
}

export const Horizontal: Story = {
  render: () => (
    <StoryStack gap={24}>
      <StorySection title='direction="horizontal"'>
        <StoryFrame padded={false} style={{ maxWidth: 560 }}>
          <ScrollArea direction="horizontal" padding={12} contentGap={8}>
            {rows.map((r) => (
              <StoryBlock key={r} label={r} style={{ width: 140 }} />
            ))}
          </ScrollArea>
        </StoryFrame>
      </StorySection>
      <StorySection title="snapToInterval={148}" description="Card carousel: snaps a card at a time.">
        <StoryFrame padded={false} style={{ maxWidth: 560 }}>
          <ScrollArea direction="horizontal" padding={12} contentGap={8} snapToInterval={148}>
            {rows.map((r) => (
              <StoryBlock key={r} label={r} tone="selected" style={{ width: 140, minHeight: 96 }} />
            ))}
          </ScrollArea>
        </StoryFrame>
      </StorySection>
    </StoryStack>
  ),
}
