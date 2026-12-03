/**
 * LoadingOverlay stories (Scaffald/SaaS#1483)
 */

import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { Card, CardContent, CardHeader } from '../../../components/Card'
import { FullscreenSpinner, LoadingOverlay } from '../../../components/LoadingOverlay'
import { Copy, Grid, Page, Section } from '../Card/SurfaceStoryKit'

const meta: Meta = {
  title: 'Components/LoadingOverlay',
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A busy state laid over a region. By default the wash is the theme surface at 70%, so a card reads as "working" without being blacked out. Pass dimOpacity for the old black dim.',
      },
    },
  },
}

export default meta

function BusyCard({ children }: { children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader title="Crew schedule" subtitle="Week of 9 March" />
      <CardContent>
        <Copy muted>Monday: framing, north wing. Tuesday: inspection. Wednesday: drywall.</Copy>
      </CardContent>
      {children}
    </Card>
  )
}

/** The themed wash, the legacy black dim, and no dim at all. */
export const Showcase: StoryObj = {
  name: 'Showcase - over a card',
  render: () => (
    <Page>
      <Section title="Over a card">
        <Grid min={260}>
          <BusyCard>
            <LoadingOverlay />
          </BusyCard>
          <BusyCard>
            <LoadingOverlay dimOpacity={0.4} />
          </BusyCard>
          <BusyCard>
            <LoadingOverlay dimmed={false} />
          </BusyCard>
        </Grid>
      </Section>
      <Section title="FullscreenSpinner">
        <View style={{ height: 160 }}>
          <FullscreenSpinner />
        </View>
      </Section>
    </Page>
  ),
}
