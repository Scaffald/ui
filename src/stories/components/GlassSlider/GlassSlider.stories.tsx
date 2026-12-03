/**
 * GlassSlider stories (Scaffald/SaaS#1483)
 */

import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import { Sun, Volume2 } from 'lucide-react-native'
import { GlassSlider } from '../../../components/GlassSlider'
import { Section, Wallpaper } from '../Card/SurfaceStoryKit'

const meta: Meta = {
  title: 'Components/GlassSlider',
  parameters: {
    layout: 'padded',
    docs: {
      description: { component: 'A Control Center style slider on Liquid Glass, vertical or horizontal.' },
    },
  },
}

export default meta

/** Vertical and horizontal, with icons, and disabled. Drag is live. */
export const Showcase: StoryObj = {
  name: 'Showcase - orientations and states',
  render: function Render() {
    const [a, setA] = useState(0.6)
    const [b, setB] = useState(0.3)
    const [c, setC] = useState(0.45)
    return (
      <Section title="Over a wallpaper">
        <Wallpaper>
          <View style={{ flexDirection: 'row', gap: 24, alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <GlassSlider vertical value={a} onValueChange={setA} icon={<Sun size={20} color="#ffffff" />} accessibilityLabel="Brightness" />
            <GlassSlider vertical value={b} onValueChange={setB} icon={<Volume2 size={20} color="#ffffff" />} accessibilityLabel="Volume" />
            <GlassSlider vertical value={0.5} onValueChange={() => {}} disabled accessibilityLabel="Disabled" />
            <GlassSlider value={c} onValueChange={setC} icon={<Sun size={20} color="#ffffff" />} accessibilityLabel="Horizontal" />
          </View>
        </Wallpaper>
      </Section>
    )
  },
}
