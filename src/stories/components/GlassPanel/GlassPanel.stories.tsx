/**
 * GlassPanel stories (Scaffald/SaaS#1483)
 */

import type { Meta, StoryObj } from '@storybook/react'
import { Text, View } from 'react-native'
import { GlassPanel } from '../../../components/GlassPanel'
import type { GlassMaterial } from '../../../tokens/glass'
import { Section, Wallpaper } from '../Card/SurfaceStoryKit'

const meta: Meta = {
  title: 'Components/GlassPanel',
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A Liquid Glass panel for content over imagery (a map, a photo). For a panel over the page, use Card or the quiet surfaces instead.',
      },
    },
  },
}

export default meta

const MATERIALS: GlassMaterial[] = ['ultrathin', 'thin', 'regular', 'thick', 'chrome']
const label = { color: '#ffffff', fontSize: 14, fontWeight: '600' as const }

/** Every material density, with and without a header and footer. */
export const Showcase: StoryObj = {
  name: 'Showcase - materials',
  render: () => (
    <Section title="Materials (over a wallpaper)">
      <Wallpaper>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
          {MATERIALS.map((material) => (
            <GlassPanel key={material} material={material} padding="lg" style={{ width: 180 }}>
              <Text style={label}>{material}</Text>
            </GlassPanel>
          ))}
          <GlassPanel
            material="regular"
            padding="lg"
            header={<Text style={label}>Header</Text>}
            footer={<Text style={{ ...label, fontWeight: '400' }}>Footer</Text>}
            style={{ width: 240 }}
          >
            <Text style={{ ...label, fontWeight: '400' }}>With header and footer</Text>
          </GlassPanel>
        </View>
      </Wallpaper>
    </Section>
  ),
}
