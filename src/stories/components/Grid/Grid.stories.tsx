/**
 * Grid component stories — CSS grid on web, a flex-wrap fallback on native.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { Grid, GridItem } from '../../../components/Grid'
import { StoryBlock, StorySection, StoryStack } from '../Layout/storyKit'

const meta: Meta<typeof Grid> = {
  title: 'Components/Grid',
  component: Grid,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof Grid>

const cells = (n: number) =>
  Array.from({ length: n }, (_, i) => `${i + 1}`).map((label) => (
    <StoryBlock key={label} label={label} />
  ))

export const Columns: Story = {
  render: () => (
    <StoryStack>
      {[2, 3, 4].map((n) => (
        <StorySection key={n} title={`columns={${n}} gap={16}`}>
          <Grid columns={n} gap={16}>
            {cells(n * 2)}
          </Grid>
        </StorySection>
      ))}
    </StoryStack>
  ),
}

// One column on a phone, two from 660, four from 1020.
export const Responsive: Story = {
  render: () => (
    <StorySection
      title="columns={{ base: 1, xs: 2, md: 4 }}"
      description="Resize the viewport (or use the phone capture) to watch it reflow."
    >
      <Grid columns={{ base: 1, xs: 2, md: 4 }} gap={{ base: 12, md: 16 }}>
        {cells(8)}
      </Grid>
    </StorySection>
  ),
}

export const Spanning: Story = {
  render: () => (
    <StorySection title="GridItem colSpan / rowSpan">
      <Grid columns={4} gap={16}>
        <GridItem colSpan={2} rowSpan={2}>
          <StoryBlock label="colSpan 2 · rowSpan 2" tone="selected" style={{ flex: 1 }} />
        </GridItem>
        {cells(4)}
        <GridItem colSpan={4}>
          <StoryBlock label="colSpan 4" tone="subtle" />
        </GridItem>
      </Grid>
    </StorySection>
  ),
}

export const Gaps: Story = {
  render: () => (
    <StoryStack>
      {[4, 8, 16, 24].map((gap) => (
        <StorySection key={gap} title={`gap={${gap}}`}>
          <Grid columns={4} gap={gap}>
            {cells(4)}
          </Grid>
        </StorySection>
      ))}
    </StoryStack>
  ),
}
