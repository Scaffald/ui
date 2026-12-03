/**
 * Icon wrapper and the kit's own glyphs (InfoIcon, CancelIcon, CheckIcon).
 */

import type { Meta, StoryObj } from '@storybook/react'
import { View, StyleSheet } from 'react-native'
import { Bell, Calendar, HardHat, Search, Settings, Truck } from 'lucide-react-native'
import { CancelIcon, CheckIcon, Icon, InfoIcon, iconSizes, type IconSizeName } from '../../../components/Icon'
import { Text } from '../../../components/Typography'
import { useThemeContext } from '../../../theme'
import { colors, type IconColorToken } from '../../../tokens/colors'
import { radiusScale } from '../../../tokens/borders'

const meta: Meta<typeof Icon> = {
  title: 'Components/Icon',
  component: Icon,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Wraps any { size, color } icon (Lucide) in a box of exactly `size`, coloured from the theme\'s icon.* tokens via `tone`. Decorative (aria-hidden) unless given an accessibilityLabel, in which case it is role="img".',
      },
    },
  },
  args: { component: HardHat, size: 'md', tone: 'muted' },
  argTypes: {
    component: { control: false },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl', 12, 14, 18, 28] },
    tone: {
      control: 'select',
      options: ['default', 'subtle', 'muted', 'active', 'selected', 'disabled', 'error', 'warning', 'success', 'info'],
    },
  },
}

export default meta
type Story = StoryObj<typeof Icon>

function Caption({ children }: { children: string }) {
  return (
    <Text size="xs" color="tertiary" mono>
      {children}
    </Text>
  )
}

export const Playground: Story = {}

export const Sizes: Story = {
  render: () => (
    <View style={styles.row}>
      {(Object.keys(iconSizes) as IconSizeName[]).map((s) => (
        <View key={s} style={styles.cell}>
          <View style={styles.box}>
            <Icon component={Calendar} size={s} tone="default" />
          </View>
          <Caption>{`${s} · ${iconSizes[s]}`}</Caption>
        </View>
      ))}
    </View>
  ),
}

const TONES: IconColorToken[] = ['default', 'subtle', 'muted', 'active', 'disabled', 'error', 'warning', 'success', 'info']

export const Tones: Story = {
  render: () => (
    <View style={styles.row}>
      {TONES.map((t) => (
        <View key={t} style={styles.cell}>
          <View style={styles.box}>
            <Icon component={Bell} tone={t} size="lg" />
          </View>
          <Caption>{t}</Caption>
        </View>
      ))}
    </View>
  ),
}

function InlineAlignment() {
  const { theme } = useThemeContext()
  return (
    <View style={{ gap: 12 }}>
      {(
        [
          ['sm', 'sm', Search, 'Search crews'],
          ['md', 'md', Truck, 'Deliveries today'],
          ['lg', 'lg', Settings, 'Project settings'],
        ] as const
      ).map(([iconSize, textSize, Glyph, label]) => (
        <View
          key={label}
          style={[styles.inline, { borderColor: colors.border[theme].subtle }]}
        >
          <Icon component={Glyph} size={iconSize === 'lg' ? 'md' : iconSize === 'md' ? 'sm' : 'xs'} tone="subtle" />
          <Text size={textSize === 'lg' ? 'lg' : textSize === 'md' ? 'md' : 'sm'}>{label}</Text>
        </View>
      ))}
      <Caption>Icon one step smaller than the text it sits beside, centred on the line box</Caption>
    </View>
  )
}

export const WithText: Story = {
  name: 'Beside text',
  render: () => <InlineAlignment />,
}

export const Accessible: Story = {
  name: 'Labelled vs decorative',
  render: () => (
    <View style={styles.row}>
      <View style={styles.cell}>
        <Icon component={Bell} tone="default" />
        <Caption>decorative (aria-hidden)</Caption>
      </View>
      <View style={styles.cell}>
        <Icon component={Bell} tone="active" accessibilityLabel="3 unread notifications" />
        <Caption>role="img", labelled</Caption>
      </View>
    </View>
  ),
}

function Glyphs() {
  const { theme } = useThemeContext()
  return (
    <View style={{ gap: 24 }}>
      {(
        [
          ['InfoIcon', (s: number) => <InfoIcon size={s} />],
          ['InfoIcon info', (s: number) => <InfoIcon size={s} color={colors.fg[theme].info} />],
          ['CancelIcon', (s: number) => <CancelIcon size={s} />],
          ['CancelIcon error', (s: number) => <CancelIcon size={s} color={colors.fg[theme].error} />],
          ['CheckIcon', (s: number) => <CheckIcon size={s} color={colors.fg[theme].success} />],
        ] as const
      ).map(([name, render]) => (
        <View key={name} style={styles.glyphRow}>
          <View style={{ width: 140 }}>
            <Caption>{name}</Caption>
          </View>
          {[12, 16, 18, 24, 32].map((s) => (
            <View key={s} style={styles.glyphCell}>
              {render(s)}
            </View>
          ))}
        </View>
      ))}
      <Caption>12 · 16 · 18 · 24 · 32 — default colours follow the theme</Caption>
    </View>
  )
}

export const KitGlyphs: Story = {
  name: 'Kit glyphs',
  render: () => <Glyphs />,
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 24, alignItems: 'flex-end' },
  cell: { alignItems: 'center', gap: 8, minWidth: 64 },
  box: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  inline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: radiusScale.md,
    alignSelf: 'flex-start',
  },
  glyphRow: { flexDirection: 'row', alignItems: 'center', gap: 20, flexWrap: 'wrap' },
  glyphCell: { width: 40, alignItems: 'center', justifyContent: 'center' },
})
