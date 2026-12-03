/**
 * Radius tokens — three interface steps and the pill.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { View, StyleSheet } from 'react-native'
import { borderRadius, radiusScale } from '../../tokens/borders'
import { colors } from '../../tokens/colors'
import { useThemeContext } from '../../theme'
import { DocPage, DocSection, DocText, Token } from './TokenDocs'

const meta: Meta = {
  title: 'Tokens/Radius',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Corners stay nearly square: 2 · 4 · 7, plus a full pill. Separation comes from hairlines and whitespace, not from rounding.',
      },
    },
  },
}

export default meta
type Story = StoryObj

const SCALE = [
  ['sm', radiusScale.sm, 'Chips, tags, inline code', 'xxxs · xxs'],
  ['md', radiusScale.md, 'Inputs, buttons, menu items', 'xs · s · m'],
  ['lg', radiusScale.lg, 'Cards, panels, popovers, modals', 'l · xl · xxl · xxxl · xxxxl'],
  ['full', radiusScale.full, 'Avatars, pills, toggles, dots', 'max'],
] as const

function Shape({ r, wide }: { r: number; wide?: boolean }) {
  const { theme } = useThemeContext()
  return (
    <View
      style={{
        width: wide ? 120 : 72,
        height: 72,
        borderRadius: r,
        borderWidth: 1,
        borderColor: colors.border[theme].emphasis,
        backgroundColor: colors.bg[theme].muted,
      }}
    />
  )
}

function ScaleRows() {
  const { theme } = useThemeContext()
  return (
    <>
      {SCALE.map(([name, px, use, aliases]) => (
        <View key={name} style={[styles.row, { borderBottomColor: colors.border[theme].subtle }]}>
          <Shape r={px} wide={name === 'full'} />
          <View style={styles.meta}>
            <Token>radiusScale.{name}</Token>
            <DocText mono size="caption" tone="tertiary">
              {px === 999 ? '999 (pill)' : `${px}px`}
            </DocText>
          </View>
          <View style={styles.use}>
            <DocText tone="secondary">{use}</DocText>
            <DocText size="caption" tone="tertiary">
              borderRadius.{aliases}
            </DocText>
          </View>
        </View>
      ))}
    </>
  )
}

export const Scale: Story = {
  render: () => (
    <DocPage
      title="Radius"
      lede="Every borderRadius name from l to xxxxl is 7px on purpose (#1006). A component that offers a radius prop should map onto these four steps, not promise sizes the scale does not have."
    >
      <DocSection title="Interface scale">
        <ScaleRows />
      </DocSection>
      <DocSection
        title="Platform shapes"
        description="iOS 26 sheet, alert and menu radii. The platform sets these; they are not part of the interface scale — never reach for them to round a card."
      >
        <View style={styles.platform}>
          {(['menuAction', 'alertField', 'menuContainer', 'sheet'] as const).map((k) => (
            <View key={k} style={styles.platformCell}>
              <Shape r={borderRadius[k]} wide />
              <Token>borderRadius.{k}</Token>
              <DocText mono size="caption" tone="tertiary">
                {borderRadius[k]}px
              </DocText>
            </View>
          ))}
        </View>
      </DocSection>
    </DocPage>
  ),
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 20, paddingVertical: 14, borderBottomWidth: 1 },
  meta: { width: 150, gap: 2 },
  use: { flex: 1, minWidth: 200, gap: 2 },
  platform: { flexDirection: 'row', flexWrap: 'wrap', gap: 24 },
  platformCell: { gap: 6 },
})
