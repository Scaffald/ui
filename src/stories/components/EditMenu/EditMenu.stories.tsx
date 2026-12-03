/**
 * EditMenu stories (Scaffald/SaaS#1483)
 */

import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { EditMenu } from '../../../components/EditMenu'
import { Copy, Page, Section } from '../Card/SurfaceStoryKit'

const meta: Meta = {
  title: 'Components/EditMenu',
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'The iOS 26 floating edit menu (Cut, Copy, Paste...) that appears over selected text.',
      },
    },
  },
}

export default meta

/** Plain, with a destructive and a disabled action, and with the More chevron. */
export const Showcase: StoryObj = {
  name: 'Showcase - actions',
  render: () => (
    <Page maxWidth={640}>
      <Section title="Edit menu over a paragraph">
        <View style={{ gap: 16, alignItems: 'flex-start' }}>
          <EditMenu
            visible
            actions={[
              { label: 'Cut', onPress: () => {} },
              { label: 'Copy', onPress: () => {} },
              { label: 'Paste', onPress: () => {} },
            ]}
          />
          <EditMenu
            visible
            onMore={() => {}}
            actions={[
              { label: 'Copy', onPress: () => {} },
              { label: 'Select all', onPress: () => {}, disabled: true },
              { label: 'Delete', onPress: () => {}, destructive: true },
            ]}
          />
          <Copy muted>Foundations poured Tuesday; framing starts once the slab cures.</Copy>
        </View>
      </Section>
    </Page>
  ),
}
