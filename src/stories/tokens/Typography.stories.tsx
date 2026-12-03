/**
 * Type tokens — the six-step interface scale plus display, weights, faces and
 * tracking.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { View, Text as RNText, StyleSheet } from 'react-native'
import {
  fontFamily,
  fontScale,
  fontSize,
  fontWeight,
  letterSpacing,
  lineHeight,
} from '../../tokens/typography'
import { colors } from '../../tokens/colors'
import { useThemeContext } from '../../theme'
import { getFontFamily } from '../../components/Typography/Typography.styles'
import { DocPage, DocSection, DocText, Token } from './TokenDocs'

const meta: Meta = {
  title: 'Tokens/Typography',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Six interface steps — 11 · 12.5 · 14 · 17 · 22 · 30 — and a 42px display size for page titles. Body leads at ~1.55, headings at ~1.15, and tracking tightens as size grows.',
      },
    },
  },
}

export default meta
type Story = StoryObj

const steps = [
  { step: 'display', px: fontScale.display, lh: lineHeight.h1, ls: letterSpacing.largeTitle, names: 'h1', role: 'Page titles only', heading: true, weight: 'bold' },
  { step: 'step6', px: fontScale.step6, lh: lineHeight.h2, ls: letterSpacing.title1, names: 'h2', role: 'Section titles', heading: true, weight: 'bold' },
  { step: 'step5', px: fontScale.step5, lh: lineHeight.h3, ls: letterSpacing.title2, names: 'h3 · xl · 2xl', role: 'Card and panel titles', heading: true, weight: 'semibold' },
  { step: 'step4', px: fontScale.step4, lh: lineHeight.h4, ls: letterSpacing.title3, names: 'h4 · lg', role: 'Sub-sections, lead text', heading: true, weight: 'semibold' },
  { step: 'step3', px: fontScale.step3, lh: lineHeight.md, ls: letterSpacing.body, names: 'md · h5', role: 'Body base; h5 is this size in semibold', heading: false, weight: 'regular' },
  { step: 'step2', px: fontScale.step2, lh: lineHeight.sm, ls: letterSpacing.footnote, names: 'xs · sm', role: 'Secondary text, captions, table cells', heading: false, weight: 'regular' },
  { step: 'step1', px: fontScale.step1, lh: lineHeight.xxs, ls: letterSpacing.caption2, names: 'xxs · h6', role: 'Badges, timestamps, kickers', heading: false, weight: 'regular' },
] as const

function ScaleRow({ row }: { row: (typeof steps)[number] }) {
  const { theme } = useThemeContext()
  return (
    <View style={[styles.scaleRow, { borderBottomColor: colors.border[theme].subtle }]}>
      <View style={styles.scaleMeta}>
        <Token>fontScale.{row.step}</Token>
        <DocText mono size="caption" tone="tertiary">
          {row.px} / {row.lh} · {row.ls > 0 ? '+' : ''}
          {row.ls}
        </DocText>
        <DocText size="caption" tone="tertiary">
          {row.names}
        </DocText>
      </View>
      <View style={styles.scaleSample}>
        <RNText
          numberOfLines={1}
          style={{
            fontFamily: getFontFamily(row.weight, false, row.heading),
            fontSize: row.px,
            lineHeight: row.lh,
            letterSpacing: row.ls,
            fontWeight: fontWeight[row.weight],
            color: colors.text[theme].primary,
          }}
        >
          Pour schedule for Level 3
        </RNText>
        <DocText size="caption" tone="tertiary">
          {row.role}
        </DocText>
      </View>
    </View>
  )
}

export const TypeScale: Story = {
  render: () => (
    <DocPage
      title="Type scale"
      lede="Every fontSize token is an alias onto one of these steps, so neighbouring components cannot drift by a pixel. Web headings set in the display serif; native headings stay on Roboto."
    >
      <DocSection title="Steps" description="Size / line height · tracking in px. The fontSize names under each step are the aliases that resolve to each step.">
        {steps.map((row) => (
          <ScaleRow key={row.step} row={row} />
        ))}
      </DocSection>
    </DocPage>
  ),
}

function WeightsAndFaces() {
  const { theme } = useThemeContext()
  const ink = colors.text[theme].primary
  return (
    <>
      <DocSection title="Weights" description="Four weights. Native Roboto has no 600, so semibold renders as Medium there; do not lean on the 500/600 difference alone.">
        <View style={styles.weightGrid}>
          {(Object.keys(fontWeight) as Array<keyof typeof fontWeight>).map((w) => (
            <View key={w} style={styles.weightCell}>
              <RNText style={{ fontFamily: 'Roboto', fontSize: 30, lineHeight: 34, fontWeight: fontWeight[w], color: ink }}>Ag</RNText>
              <Token>fontWeight.{w}</Token>
              <DocText mono size="caption" tone="tertiary">
                {fontWeight[w]}
              </DocText>
            </View>
          ))}
        </View>
      </DocSection>
      <DocSection title="Faces" description="body/sans for the interface, heading for display on web, mono for figures and code, serif for long-form reading.">
        {(
          [
            ['heading', getFontFamily('bold', false, true), 'Schedule a site walk'],
            ['body', fontFamily.body, 'Crew of six, starting 7:00 on Monday'],
            ['mono', `'${fontFamily.mono}', ui-monospace, monospace`, 'PO-2026-0418 · $14,250.00'],
            ['serif', `'${fontFamily.serif}', Georgia, serif`, 'A note on the foundation inspection'],
          ] as const
        ).map(([name, family, sample]) => (
          <View key={name} style={[styles.faceRow, { borderBottomColor: colors.border[theme].subtle }]}>
            <View style={styles.scaleMeta}>
              <Token>fontFamily.{name}</Token>
            </View>
            <RNText style={{ fontFamily: family, fontSize: 22, lineHeight: 28, color: ink, flex: 1 }}>{sample}</RNText>
          </View>
        ))}
      </DocSection>
    </>
  )
}

export const WeightsAndFamilies: Story = {
  render: () => (
    <DocPage title="Weights and faces">
      <WeightsAndFaces />
    </DocPage>
  ),
}

function Rhythm() {
  const { theme } = useThemeContext()
  const t = colors.text[theme]
  return (
    <View style={styles.rhythm}>
      <RNText
        style={{
          fontFamily: 'Roboto',
          fontSize: fontSize.xxs,
          lineHeight: lineHeight.h6,
          letterSpacing: letterSpacing.kicker,
          fontWeight: fontWeight.semibold,
          textTransform: 'uppercase',
          color: t.attention,
        }}
      >
        Tower crane · Phase 2
      </RNText>
      <RNText
        style={{
          fontFamily: getFontFamily('bold', false, true),
          fontSize: fontSize.h2,
          lineHeight: lineHeight.h2,
          letterSpacing: letterSpacing.title1,
          fontWeight: fontWeight.bold,
          color: t.primary,
          marginTop: 4,
        }}
      >
        Lift plan review
      </RNText>
      <RNText
        style={{
          fontFamily: 'Roboto',
          fontSize: fontSize.lg,
          lineHeight: lineHeight.lg,
          color: t.secondary,
          marginTop: 8,
        }}
      >
        Three picks need a second signature before Thursday's pour.
      </RNText>
      <RNText
        style={{
          fontFamily: getFontFamily('semibold', false, true),
          fontSize: fontSize.h4,
          lineHeight: lineHeight.h4,
          letterSpacing: letterSpacing.title3,
          fontWeight: fontWeight.semibold,
          color: t.primary,
          marginTop: 24,
        }}
      >
        Before the lift
      </RNText>
      <RNText
        style={{
          fontFamily: 'Roboto',
          fontSize: fontSize.md,
          lineHeight: lineHeight.md,
          color: t.secondary,
          marginTop: 6,
          maxWidth: 620,
        }}
      >
        Confirm the exclusion zone with the site lead, check the anemometer reading against the crane's wind
        limit, and log the rigging inspection. Body text sets at 14 on 22, a 1.55 lead that holds a comfortable
        measure at around 70 characters.
      </RNText>
      <RNText
        style={{
          fontFamily: 'Roboto',
          fontSize: fontSize.sm,
          lineHeight: lineHeight.sm,
          letterSpacing: letterSpacing.caption1,
          color: t.tertiary,
          marginTop: 8,
        }}
      >
        Updated 2 hours ago by J. Alvarez
      </RNText>
    </View>
  )
}

export const InUse: Story = {
  name: 'In use',
  render: () => (
    <DocPage title="The scale in use" lede="Kicker, page title, lead, section heading, body and metadata — one of each, with the spacing the components use between them.">
      <DocSection title="A screen header and its first section">
        <Rhythm />
      </DocSection>
    </DocPage>
  ),
}

const styles = StyleSheet.create({
  scaleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  scaleMeta: { width: 168, gap: 2 },
  scaleSample: { flex: 1, minWidth: 240, gap: 2 },
  weightGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 24 },
  weightCell: { minWidth: 120, gap: 4 },
  faceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  rhythm: { maxWidth: 720 },
})
