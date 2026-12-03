/**
 * Show / Hide / Responsive — breakpoint-aware rendering.
 *
 * Breakpoints: xs 660 · sm 800 · md 1020 · lg 1280 · xl 1420 · xxl 1600.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { Hide, Responsive, Show } from '../../../components/Responsive'
import { StoryBlock, StoryNote, StorySection, StoryStack } from '../Layout/storyKit'

const meta: Meta<typeof Responsive> = {
  title: 'Components/Responsive',
  component: Responsive,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof Responsive>

export const ShowAndHide: Story = {
  render: () => (
    <StoryStack gap={24}>
      <StorySection title='<Show below="sm">' description="Phones and small tablets only.">
        <Show below="sm">
          <StoryBlock label="Visible below 800px" tone="selected" />
        </Show>
      </StorySection>
      <StorySection title='<Show above="md">' description="Desktop only.">
        <Show above="md">
          <StoryBlock label="Visible from 1020px" tone="selected" />
        </Show>
      </StorySection>
      <StorySection title='<Hide below="xs">' description="Hidden on a phone.">
        <Hide below="xs">
          <StoryBlock label="Hidden below 660px" tone="subtle" />
        </Hide>
      </StorySection>
    </StoryStack>
  ),
}

export const RenderProp: Story = {
  render: () => (
    <StorySection title="<Responsive>{(info) => …}</Responsive>">
      <Responsive>
        {({ breakpoint, isMobile, isTablet, isDesktop, width }) => (
          <StoryBlock
            tone={isDesktop ? 'selected' : 'muted'}
            label={`${width}px · breakpoint ${breakpoint} · ${
              isMobile ? 'mobile' : isTablet ? 'tablet' : 'desktop'
            }`}
          />
        )}
      </Responsive>
      <StoryNote>The block turns teal at desktop widths (1280+).</StoryNote>
    </StorySection>
  ),
}
