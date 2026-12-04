/**
 * GlassWidget stories (Scaffald/SaaS#1483)
 */

import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { Wifi, Bluetooth, HardHat } from 'lucide-react-native'
import { GlassWidget } from '../../../components/GlassWidget'
import { Section, Wallpaper } from '../Card/SurfaceStoryKit'

const meta: Meta = {
  title: 'Components/GlassWidget',
  parameters: {
    layout: 'padded',
    docs: {
      description: { component: 'A Control Center tile on Liquid Glass, in three sizes.' },
    },
  },
}

export default meta

/** The size matrix: sm (icon), md (icon + title), lg (title, subtitle, content). */
export const Showcase: StoryObj = {
  name: 'Showcase - sizes',
  render: () => (
    <Section title="Sizes (over a wallpaper)">
      <Wallpaper>
        <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <GlassWidget size="sm" icon={<Wifi size={22} color="#ffffff" />} />
          <GlassWidget size="sm" icon={<Bluetooth size={22} color="#ffffff" />} pressable onPress={() => {}} accessibilityLabel="Bluetooth" />
          <GlassWidget size="md" title="Site Wi-Fi" subtitle="Connected" icon={<Wifi size={20} color="#ffffff" />} />
          <GlassWidget size="lg" title="On site" subtitle="6 crew" icon={<HardHat size={22} color="#ffffff" />} />
        </View>
      </Wallpaper>
    </Section>
  ),
}
