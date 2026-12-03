/**
 * DiscoverCard stories (Scaffald/SaaS#1483)
 */

import type { Meta, StoryObj } from '@storybook/react'
import { DiscoverCard } from '../../../components/DiscoverCard'
import { Copy, Grid, Page, Section } from '../Card/SurfaceStoryKit'

const meta: Meta = {
  title: 'Components/DiscoverCard',
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A pressable result card for job, organisation and employer search. Tone edges come from the theme: info is the info slate, warning the amber attention rule, selected the interactive teal.',
      },
    },
  },
}

export default meta

function Body({ title, meta: line }: { title: string; meta: string }) {
  return (
    <>
      <Copy strong>{title}</Copy>
      <Copy muted>{line}</Copy>
    </>
  )
}

/** Every tone, selected, and a static (non-interactive) card. Hover and Tab are live. */
export const Showcase: StoryObj = {
  name: 'Showcase - tones and states',
  render: () => (
    <Page>
      <Section title="Tones and states">
        <Grid min={240}>
          <DiscoverCard onPress={() => {}}>
            <Body title="Journeyman electrician" meta="Harbor Builders, Portland" />
          </DiscoverCard>
          <DiscoverCard onPress={() => {}} variant="info">
            <Body title="Site supervisor" meta="New this week" />
          </DiscoverCard>
          <DiscoverCard onPress={() => {}} variant="warning">
            <Body title="Concrete finisher" meta="Closes in 2 days" />
          </DiscoverCard>
          <DiscoverCard onPress={() => {}} isSelected>
            <Body title="Crane operator" meta="Selected" />
          </DiscoverCard>
          <DiscoverCard interactive={false}>
            <Body title="Static card" meta="interactive={false}" />
          </DiscoverCard>
        </Grid>
      </Section>
    </Page>
  ),
}
