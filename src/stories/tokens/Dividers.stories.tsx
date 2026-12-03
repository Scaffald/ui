/**
 * Divider tokens — rule colours per theme, widths and the label gap.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { View, StyleSheet } from 'react-native'
import { dividerColors, dividerGap, dividerWidth } from '../../tokens/dividers'
import { colors } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { radiusScale } from '../../tokens/borders'
import { useThemeContext } from '../../theme'
import { DocPage, DocSection, DocText, ThemePair, Token } from './TokenDocs'

const meta: Meta = {
  title: 'Tokens/Dividers',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Hairline rules. `dividerColors[theme].default` between sections, `.subtle` between rows inside one surface. `dividerColor` (no theme) is the light value, kept for compatibility.',
      },
    },
  },
}

export default meta
type Story = StoryObj

function Rows({ theme }: { theme: 'light' | 'dark' }) {
  return (
    <View style={[styles.surface, { backgroundColor: colors.bg[theme].subtle, borderColor: dividerColors[theme].default }]}>
      {['Foundation inspection', 'Rebar delivery', 'Formwork sign-off'].map((t, i) => (
        <View
          key={t}
          style={[
            styles.listRow,
            i > 0 && { borderTopWidth: dividerWidth.thin, borderTopColor: dividerColors[theme].subtle },
          ]}
        >
          <DocText tone="primary">{t}</DocText>
          <DocText size="caption" tone="tertiary">
            Tue
          </DocText>
        </View>
      ))}
    </View>
  )
}

export const DividerVariants: Story = {
  name: 'Rules',
  render: () => (
    <DocPage title="Dividers" lede="A rule separates; it should never be the loudest thing on a surface. In dark the default rule is gray[700], not the gray[500] input border.">
      <DocSection title="Section and row rules">
        <ThemePair>
          {(theme) => (
            <View style={{ gap: 12 }}>
              <Token>dividerColors.{theme}.subtle — between rows</Token>
              <Rows theme={theme} />
              <Token>dividerColors.{theme}.default — around the surface, between sections</Token>
            </View>
          )}
        </ThemePair>
      </DocSection>
      <DocSection title="Widths">
        <Widths />
      </DocSection>
    </DocPage>
  ),
}

function Widths() {
  const { theme } = useThemeContext()
  return (
    <View style={{ gap: 16, maxWidth: 480 }}>
      {(Object.keys(dividerWidth) as Array<keyof typeof dividerWidth>).map((w) => (
        <View key={w} style={{ gap: 6 }}>
          <Token>
            dividerWidth.{w} · {dividerWidth[w]}px
          </Token>
          <View style={{ height: dividerWidth[w], backgroundColor: dividerColors[theme].default }} />
        </View>
      ))}
    </View>
  )
}

function Labelled() {
  const { theme } = useThemeContext()
  const rule = { flex: 1, height: dividerWidth.thin, backgroundColor: dividerColors[theme].default }
  return (
    <View style={styles.labelled}>
      <View style={rule} />
      <DocText size="caption" tone="tertiary" style={{ marginHorizontal: dividerGap }}>
        or continue with email
      </DocText>
      <View style={rule} />
    </View>
  )
}

export const DividerWithText: Story = {
  name: 'With a label',
  render: () => (
    <DocPage title="Labelled divider" lede={`dividerGap (${dividerGap}px) separates the label from each rule. The label is sentence case and tertiary.`}>
      <DocSection title="Example">
        <View style={{ maxWidth: 420 }}>
          <Labelled />
        </View>
      </DocSection>
    </DocPage>
  ),
}

const styles = StyleSheet.create({
  surface: { borderWidth: 1, borderRadius: radiusScale.lg, overflow: 'hidden' },
  listRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing[16],
    paddingVertical: spacing[12],
  },
  labelled: { flexDirection: 'row', alignItems: 'center' },
})
