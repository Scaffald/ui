/**
 * Spacing tokens — the 2/4px grid, and the named sets built on it.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { View, StyleSheet } from 'react-native'
import { spacing, namedSpacing, padding, gap, inset } from '../../tokens/spacing'
import { colors } from '../../tokens/colors'
import { radiusScale } from '../../tokens/borders'
import { useThemeContext } from '../../theme'
import { DocPage, DocSection, DocText, Token } from './TokenDocs'

const meta: Meta = {
  title: 'Tokens/Spacing',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The key IS the pixel value: spacing[16] is 16. Only the listed keys exist — spacing[3] is a type error, not 3px.',
      },
    },
  },
}

export default meta
type Story = StoryObj

const INTERFACE = [0, 2, 4, 6, 8, 10, 12, 16, 20, 24, 28, 32, 40, 48, 56, 64, 80, 96] as const
const LAYOUT = [128, 160, 192, 224, 256, 320, 384, 512, 640, 768] as const

function Bar({ value, max }: { value: number; max: number }) {
  const { theme } = useThemeContext()
  return (
    <View style={[styles.barRow, { borderBottomColor: colors.border[theme].subtle }]}>
      <View style={styles.barLabel}>
        <Token>spacing[{value}]</Token>
      </View>
      <View style={styles.barTrack}>
        <View
          style={{
            width: `${(value / max) * 100}%`,
            minWidth: value === 0 ? 0 : 2,
            height: 12,
            borderRadius: radiusScale.sm,
            backgroundColor: theme === 'light' ? colors.primary[200] : colors.primary[700],
          }}
        />
      </View>
    </View>
  )
}

export const SpacingScale: Story = {
  name: 'Scale',
  render: () => (
    <DocPage
      title="Spacing"
      lede="A 4px grid with 2px half-steps for hairline adjustments. Gaps inside a group sit at 4–12; between groups at 16–32; between sections at 40 and up."
    >
      <DocSection title="Interface steps" description="Padding, gaps and margins inside and between components.">
        {INTERFACE.map((v) => (
          <Bar key={v} value={v} max={96} />
        ))}
      </DocSection>
      <DocSection title="Layout steps" description="Column widths, rails and empty-state heights — not for padding.">
        {LAYOUT.map((v) => (
          <Bar key={v} value={v} max={768} />
        ))}
      </DocSection>
    </DocPage>
  ),
}

function NamedSet({ name, set }: { name: string; set: Record<string, number> }) {
  const { theme } = useThemeContext()
  const entries = Object.entries(set).filter(([k]) => Number.isNaN(Number(k)))
  return (
    <View style={styles.namedSet}>
      <DocText weight="semibold" tone="primary">
        {name}
      </DocText>
      {entries.map(([k, v]) => (
        <View key={k} style={[styles.namedRow, { borderBottomColor: colors.border[theme].subtle }]}>
          <Token>
            {name}.{k}
          </Token>
          <DocText mono size="caption" tone="tertiary">
            {v}
          </DocText>
        </View>
      ))}
    </View>
  )
}

export const NamedSpacing: Story = {
  name: 'Named sets',
  render: () => (
    <DocPage title="Named spacing" lede="Aliases onto the grid for when a role reads better than a number. Each resolves to a spacing key.">
      <DocSection title="Sets">
        <View style={styles.namedGrid}>
          <NamedSet name="gap" set={gap} />
          <NamedSet name="padding" set={padding} />
          <NamedSet name="inset" set={inset} />
          <NamedSet name="namedSpacing" set={namedSpacing} />
        </View>
      </DocSection>
    </DocPage>
  ),
}

function Specimen() {
  const { theme } = useThemeContext()
  const guide = theme === 'light' ? 'rgba(30, 150, 168, 0.12)' : 'rgba(63, 181, 199, 0.16)'
  return (
    <View style={[styles.card, { borderColor: colors.border[theme].default, backgroundColor: colors.bg[theme].subtle }]}>
      <View style={{ backgroundColor: guide, padding: spacing[16], borderRadius: radiusScale.md }}>
        <View style={{ gap: spacing[4], backgroundColor: colors.bg[theme].subtle }}>
          <DocText weight="semibold" tone="primary">
            Concrete pour, Level 3
          </DocText>
          <DocText size="caption" tone="tertiary">
            gap 4 inside the title group
          </DocText>
        </View>
        <View style={{ height: spacing[16], backgroundColor: guide }} />
        <View style={{ flexDirection: 'row', gap: spacing[8], backgroundColor: colors.bg[theme].subtle }}>
          {['Mon 7:00', '6 crew', '42 m³'].map((t) => (
            <View
              key={t}
              style={{
                paddingHorizontal: spacing[8],
                paddingVertical: spacing[2],
                borderRadius: radiusScale.sm,
                backgroundColor: colors.bg[theme].muted,
              }}
            >
              <DocText size="caption" tone="secondary">
                {t}
              </DocText>
            </View>
          ))}
        </View>
      </View>
      <DocText size="caption" tone="tertiary" style={{ marginTop: spacing[12] }}>
        Tinted: padding 16, the 16 between groups, chip gap 8. Tight inside, generous between.
      </DocText>
    </View>
  )
}

export const SpacingInContext: Story = {
  name: 'In context',
  render: () => (
    <DocPage title="Spacing in context">
      <DocSection title="A card, with its spacing shown">
        <Specimen />
      </DocSection>
    </DocPage>
  ),
}

const styles = StyleSheet.create({
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 6, borderBottomWidth: 1 },
  barLabel: { width: 120 },
  barTrack: { flex: 1 },
  namedGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 32 },
  namedSet: { minWidth: 200, flexGrow: 1, flexBasis: 200, gap: 4 },
  namedRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4, borderBottomWidth: 1 },
  card: { borderWidth: 1, borderRadius: radiusScale.lg, padding: spacing[16], maxWidth: 480 },
})
