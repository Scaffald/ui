/**
 * IconCircle — an icon centred in a themed disc, in a neutral or semantic tone.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { View, StyleSheet } from 'react-native'
import { AlertTriangle, Car, Check, Info, Shield, Sparkles, X } from 'lucide-react-native'
import { IconCircle } from '../../../components/IconCircle'
import type { IconCircleTone } from '../../../components/IconCircle'
import { Text } from '../../../components/Typography'
import { useThemeContext } from '../../../theme'
import { colors } from '../../../tokens/colors'
import { radiusScale } from '../../../tokens/borders'

const meta: Meta<typeof IconCircle> = {
  title: 'Components/IconCircle',
  component: IconCircle,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'The "icon in a circle" treatment for preference cards, settings rows and empty states. Tones map onto the semantic ramps: a 50-step tint and 600 icon in light, a 900-step disc and 300 icon in dark. Not interactive — wrap it in a Pressable if it must be.',
      },
    },
  },
  args: { icon: Shield, size: 40, tone: 'neutral' },
  argTypes: {
    icon: { control: false },
    tone: { control: 'select', options: ['neutral', 'primary', 'success', 'warning', 'error', 'info'] },
    size: { control: { type: 'range', min: 24, max: 72, step: 4 } },
  },
}

export default meta
type Story = StoryObj<typeof IconCircle>

export const Playground: Story = {}

const TONES: Array<[IconCircleTone, typeof Shield]> = [
  ['neutral', Car],
  ['primary', Sparkles],
  ['success', Check],
  ['warning', AlertTriangle],
  ['error', X],
  ['info', Info],
]

export const Tones: Story = {
  render: () => (
    <View style={styles.row}>
      {TONES.map(([tone, icon]) => (
        <View key={tone} style={styles.cell}>
          <IconCircle icon={icon} tone={tone} />
          <Text size="xs" color="tertiary" mono>
            {tone}
          </Text>
        </View>
      ))}
    </View>
  ),
}

export const Sizes: Story = {
  render: () => (
    <View style={{ gap: 20 }}>
      {(['neutral', 'primary'] as IconCircleTone[]).map((tone) => (
        <View key={tone} style={styles.row}>
          {[24, 32, 40, 48, 64].map((s) => (
            <View key={s} style={styles.cell}>
              <IconCircle icon={Shield} size={s} tone={tone} />
              <Text size="xs" color="tertiary" mono>
                {String(s)}
              </Text>
            </View>
          ))}
        </View>
      ))}
    </View>
  ),
}

function InCard() {
  const { theme } = useThemeContext()
  return (
    <View style={{ gap: 12, maxWidth: 520 }}>
      {(
        [
          ['neutral', Car, "Driver's licence", 'Class C, expires 2028'],
          ['success', Check, 'Background check', 'Cleared on 14 Nov'],
          ['warning', AlertTriangle, 'Safety certificate', 'Expires in 9 days'],
        ] as const
      ).map(([tone, icon, title, meta]) => (
        <View
          key={title}
          style={[styles.card, { borderColor: colors.border[theme].default, backgroundColor: colors.bg[theme].subtle }]}
        >
          <IconCircle icon={icon} tone={tone} size={36} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text weight="semibold">{title}</Text>
            <Text size="sm" color="tertiary">
              {meta}
            </Text>
          </View>
        </View>
      ))}
    </View>
  )
}

export const InContext: Story = {
  name: 'In a settings card',
  render: () => <InCard />,
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 24, alignItems: 'flex-end' },
  cell: { alignItems: 'center', gap: 8, minWidth: 56 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderWidth: 1,
    borderRadius: radiusScale.lg,
  },
})
