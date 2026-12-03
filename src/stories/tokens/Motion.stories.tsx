/**
 * Motion tokens — durations and curves.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { View, StyleSheet } from 'react-native'
import { duration, easing } from '../../tokens/animations'
import { colors } from '../../tokens/colors'
import { useThemeContext } from '../../theme'
import { DocPage, DocSection, DocText, Token } from './TokenDocs'

const meta: Meta = {
  title: 'Tokens/Motion',
  parameters: { layout: 'fullscreen' },
}

export default meta
type Story = StoryObj

const USE: Record<string, string> = {
  instant: 'No transition',
  fastest: 'Press feedback, colour on hover',
  faster: 'Hover, focus, toggles — the interface default',
  fast: 'Menus and popovers opening',
  normal: 'Sheets, drawers, page-level panels',
  slow: 'Large layout changes',
  slower: 'Rare: onboarding moments',
  slowest: 'Avoid in product UI',
}

const CURVES: Array<[keyof typeof easing, string]> = [
  ['easeOutQuart', 'Default for state changes: quick to respond, soft to land'],
  ['easeOutExpo', 'Entrances that travel: sheets, drawers'],
  ['easeInOutCubic', 'Elements moving between two resting places'],
  ['easeIn', 'Exits only, and short'],
  ['spring', 'Overshoots — avoid for interface state'],
]

function Rows() {
  const { theme } = useThemeContext()
  const rule = colors.border[theme].subtle
  return (
    <>
      <DocSection title="Durations" description="Most interface motion lives between 100 and 200ms. Under prefers-reduced-motion, cross-fade or skip.">
        {(Object.keys(duration) as Array<keyof typeof duration>).map((k) => (
          <View key={k} style={[styles.row, { borderBottomColor: rule }]}>
            <View style={styles.name}>
              <Token>duration.{k}</Token>
            </View>
            <DocText mono size="caption" tone="tertiary" style={styles.value}>
              {duration[k]}ms
            </DocText>
            <View style={styles.bar}>
              <View
                style={{
                  width: `${(duration[k] / 700) * 100}%`,
                  height: 6,
                  borderRadius: 2,
                  backgroundColor: theme === 'light' ? colors.primary[200] : colors.primary[700],
                }}
              />
            </View>
            <DocText size="caption" tone="secondary" style={styles.use}>
              {USE[k]}
            </DocText>
          </View>
        ))}
      </DocSection>
      <DocSection title="Curves">
        {CURVES.map(([k, use]) => (
          <View key={k} style={[styles.row, { borderBottomColor: rule }]}>
            <View style={styles.name}>
              <Token>easing.{k}</Token>
            </View>
            <DocText mono size="caption" tone="tertiary" style={styles.curve}>
              {easing[k]}
            </DocText>
            <DocText size="caption" tone="secondary" style={styles.use}>
              {use}
            </DocText>
          </View>
        ))}
      </DocSection>
    </>
  )
}

export const DurationsAndCurves: Story = {
  name: 'Durations and curves',
  render: () => (
    <DocPage title="Motion" lede="Restrained: motion confirms a change, it does not decorate one. Short durations, ease-out curves, no bounce.">
      <Rows />
    </DocPage>
  ),
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 16, paddingVertical: 8, borderBottomWidth: 1 },
  name: { width: 170 },
  value: { width: 56 },
  bar: { width: 140 },
  curve: { width: 260 },
  use: { flex: 1, minWidth: 200 },
})
