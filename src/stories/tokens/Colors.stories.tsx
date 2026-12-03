/**
 * Colour tokens — ramps, themed semantic aliases, and the accent rule.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { View, StyleSheet } from 'react-native'
import { colors } from '../../tokens/colors'
import { radiusScale } from '../../tokens/borders'
import { useThemeContext } from '../../theme'
import { AliasTable, DocPage, DocSection, DocText, RampStrip, ThemePair, Token, contrast } from './TokenDocs'

const meta: Meta = {
  title: 'Tokens/Colors',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Warm-stone neutrals, the teal interactive accent, the amber priority accent and the moss / terracotta / slate status ramps — then the themed aliases components actually read.',
      },
    },
  },
}

export default meta
type Story = StoryObj

export const Ramps: Story = {
  render: () => (
    <DocPage
      title="Colour ramps"
      lede="Ten steps per ramp. Light themes lean on 500–700 for marks and text; dark themes invert to 300–400, because a step that carries on white sinks into the warm near-black ground. Components read the semantic aliases, not these."
    >
      <DocSection title="Brand and neutral" description="Teal is the interactive accent: links, selection, focus. Gray is warm stone — every surface, border and body text.">
        <RampStrip name="primary" ramp={colors.primary} note="teal · interactive" />
        <RampStrip name="gray" ramp={colors.gray} note="warm stone · 750 is an extra dark-surface step" />
      </DocSection>
      <DocSection title="Status and priority" description="Amber (warning) doubles as the priority accent: overdue, over-SLA, the kicker. Never a third accent.">
        <RampStrip name="warning" ramp={colors.warning} note="amber · caution and attention" />
        <RampStrip name="error" ramp={colors.error} note="terracotta" />
        <RampStrip name="success" ramp={colors.success} note="moss" />
        <RampStrip name="info" ramp={colors.info} note="slate" />
      </DocSection>
    </DocPage>
  ),
}

const groups = [
  {
    group: 'text',
    title: 'Text',
    description:
      'primary for titles, secondary for body, tertiary for metadata. emphasis (teal) and attention (amber) are the two accents as text. Ratios are against bg.default.',
    keys: ['primary', 'secondary', 'tertiary', 'disabled', 'emphasis', 'attention', 'quaternary'],
  },
  {
    group: 'bg',
    title: 'Backgrounds',
    description: 'default is the page; subtle and muted step toward the ink for panels and wells; selected is the teal tint, attention the amber wash.',
    keys: ['default', 'subtle', 'muted', 'emphasis', 'active', 'selected', 'attention', 'disabled'],
  },
  {
    group: 'border',
    title: 'Borders',
    description: 'default outlines inputs and cards; subtle is a hairline between rows. Status borders carry a field state; focus is teal.',
    keys: ['default', 'subtle', 'muted', 'emphasis', 'focus', 'error', 'warning', 'success', 'info', 'attention'],
  },
  {
    group: 'fg',
    title: 'Foreground (non-text marks)',
    description: 'Dots, bars, check marks, chart strokes. A meaningful mark needs 3:1 against the page.',
    keys: ['default', 'subtle', 'muted', 'active', 'disabled', 'error', 'warning', 'attention', 'success', 'info'],
  },
  {
    group: 'icon',
    title: 'Icons',
    description: 'Moves step for step with fg (#1005): an icon and the text beside it are one mark.',
    keys: ['default', 'subtle', 'muted', 'active', 'selected', 'disabled', 'error', 'warning', 'success', 'info'],
  },
] as const

export const SemanticAliases: Story = {
  render: () => (
    <DocPage
      title="Semantic aliases"
      lede="What components read: colors.{group}[theme].{role}. Each role is shown in both themes regardless of the toolbar, with its ramp step and its contrast on the page."
    >
      {groups.map(({ group, title, description, keys }) => (
        <DocSection key={group} title={title} description={description}>
          <ThemePair>{(theme) => <AliasTable group={group} theme={theme} keys={[...keys]} />}</ThemePair>
        </DocSection>
      ))}
    </DocPage>
  ),
}

function AccentDemo() {
  const { theme } = useThemeContext()
  const teal = colors.text[theme].emphasis
  const amber = colors.text[theme].attention
  const page = colors.bg[theme].default
  return (
    <View style={styles.accentRow}>
      <View style={[styles.accentCard, { borderColor: colors.border[theme].default, backgroundColor: colors.bg[theme].subtle }]}>
        <DocText weight="semibold" tone="emphasis">
          Teal · interaction
        </DocText>
        <DocText tone="secondary">
          Links, the selected tab, the active nav item, focus, count tags, the brand.
        </DocText>
        <View style={[styles.chip, { backgroundColor: colors.bg[theme].selected }]}>
          <DocText size="caption" weight="semibold" tone="emphasis">
            Selected
          </DocText>
        </View>
        <DocText mono size="caption" tone="tertiary">
          text.emphasis {contrast(teal, page)?.toFixed(2)}:1
        </DocText>
      </View>
      <View style={[styles.accentCard, { borderColor: colors.border[theme].default, backgroundColor: colors.bg[theme].subtle }]}>
        <DocText weight="semibold" tone="attention">
          Amber · priority
        </DocText>
        <DocText tone="secondary">
          Overdue, over-SLA, stale in stage, needs work, the screen kicker. Never errors.
        </DocText>
        <View style={[styles.chip, { backgroundColor: colors.bg[theme].attention }]}>
          <DocText size="caption" weight="semibold" tone="attention">
            Overdue 3d
          </DocText>
        </View>
        <DocText mono size="caption" tone="tertiary">
          text.attention {contrast(amber, page)?.toFixed(2)}:1
        </DocText>
      </View>
    </View>
  )
}

export const Accents: Story = {
  render: () => (
    <DocPage
      title="Two accents, two jobs"
      lede="Decided on #983: the job decides the colour, never the component. A selected tab is interaction, so teal; an overdue row is priority, so amber."
    >
      <DocSection title="In both themes">
        <ThemePair>{() => <AccentDemo />}</ThemePair>
      </DocSection>
      <DocSection title="Tokens">
        <View style={styles.tokenList}>
          <Token>text[theme].emphasis · fg[theme].active · border[theme].focus · bg[theme].selected</Token>
          <Token>text[theme].attention · fg[theme].attention · border[theme].attention · bg[theme].attention</Token>
        </View>
      </DocSection>
    </DocPage>
  ),
}

const styles = StyleSheet.create({
  accentRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  accentCard: {
    flexGrow: 1,
    flexBasis: 220,
    borderWidth: 1,
    borderRadius: radiusScale.lg,
    padding: 16,
    gap: 8,
  },
  chip: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: radiusScale.sm },
  tokenList: { gap: 8 },
})
