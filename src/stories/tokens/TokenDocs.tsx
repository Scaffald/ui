/**
 * Token reference page kit — the shared layout for the Tokens/* stories.
 *
 * Everything here reads the theme, so the pages are correct under the
 * toolbar's light and dark. `ThemePair` renders a block twice, forced light
 * and forced dark, for the comparisons that only make sense side by side.
 *
 * Not a story file (Storybook only globs *.stories.*) and not exported from
 * the package.
 */

import type React from 'react'
import { StyleSheet, Text as RNText, View, type TextStyle, type ViewStyle } from 'react-native'
import { ThemeProvider, useThemeContext } from '../../theme'
import { colors, type ResolvedThemeMode } from '../../tokens/colors'
import { fontScale, fontWeight, lineHeight, letterSpacing } from '../../tokens/typography'
import { radiusScale } from '../../tokens/borders'

// ---------------------------------------------------------------------------
// Colour maths — WCAG 2.x relative luminance
// ---------------------------------------------------------------------------

function channel(v: number) {
  const s = v / 255
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}

function luminance(hex: string): number | null {
  const m = /^#([0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return null
  const n = m[1]
  const [r, g, b] = [0, 2, 4].map((i) => Number.parseInt(n.slice(i, i + 2), 16))
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

/** Contrast ratio between two #rrggbb colours, or null for rgba/gradients */
export function contrast(a: string, b: string): number | null {
  const la = luminance(a)
  const lb = luminance(b)
  if (la === null || lb === null) return null
  const [hi, lo] = la > lb ? [la, lb] : [lb, la]
  return (hi + 0.05) / (lo + 0.05)
}

const RAMPS = {
  primary: colors.primary,
  gray: colors.gray,
  success: colors.success,
  warning: colors.warning,
  error: colors.error,
  info: colors.info,
} as const

/** "primary[600]" for a hex that sits on one of the core ramps */
export function rampStepOf(hex: string): string | null {
  const h = hex.toLowerCase()
  if (h === '#ffffff') return 'white'
  if (h === '#000000') return 'black'
  for (const [name, ramp] of Object.entries(RAMPS)) {
    for (const [step, value] of Object.entries(ramp)) {
      if (value.toLowerCase() === h) return `${name}[${step}]`
    }
  }
  return null
}

// ---------------------------------------------------------------------------
// Type helpers — the docs use the kit's own scale, set directly
// ---------------------------------------------------------------------------

const mono = "'Roboto Mono', ui-monospace, SFMono-Regular, Menlo, monospace"

function useInk() {
  const { theme } = useThemeContext()
  return {
    theme,
    primary: colors.text[theme].primary,
    secondary: colors.text[theme].secondary,
    tertiary: colors.text[theme].tertiary,
    rule: theme === 'light' ? colors.border.light.default : colors.border.dark.subtle,
    hairline: theme === 'light' ? colors.border.light.subtle : colors.gray[750],
    page: colors.bg[theme].default,
    raised: colors.bg[theme].subtle,
    sunken: colors.bg[theme].muted,
    emphasis: colors.text[theme].emphasis,
    attention: colors.text[theme].attention,
  }
}

export function DocText({
  children,
  tone = 'secondary',
  size = 'body',
  weight = 'regular',
  mono: isMono = false,
  style,
}: {
  children: React.ReactNode
  tone?: 'primary' | 'secondary' | 'tertiary' | 'emphasis' | 'attention'
  size?: 'kicker' | 'caption' | 'body' | 'lead' | 'title' | 'display'
  weight?: keyof typeof fontWeight
  mono?: boolean
  style?: TextStyle
}) {
  const ink = useInk()
  const sizes = {
    kicker: { fontSize: fontScale.step1, lineHeight: lineHeight.h6, letterSpacing: letterSpacing.kicker },
    caption: { fontSize: fontScale.step2, lineHeight: lineHeight.xs, letterSpacing: letterSpacing.caption1 },
    body: { fontSize: fontScale.step3, lineHeight: lineHeight.md, letterSpacing: 0 },
    lead: { fontSize: fontScale.step4, lineHeight: lineHeight.lg, letterSpacing: 0 },
    title: { fontSize: fontScale.step5, lineHeight: lineHeight.h3, letterSpacing: letterSpacing.title2 },
    display: { fontSize: fontScale.step6, lineHeight: lineHeight.h2, letterSpacing: letterSpacing.title1 },
  }[size]
  return (
    <RNText
      style={[
        {
          fontFamily: isMono ? mono : 'Roboto',
          fontWeight: fontWeight[size === 'kicker' ? 'semibold' : weight],
          color: ink[tone],
          ...(size === 'kicker' ? { textTransform: 'uppercase' as const } : null),
          ...sizes,
          ...(isMono ? { letterSpacing: 0 } : null),
        },
        style,
      ]}
    >
      {children}
    </RNText>
  )
}

// ---------------------------------------------------------------------------
// Page structure
// ---------------------------------------------------------------------------

export function DocPage({
  title,
  lede,
  children,
}: {
  title: string
  lede?: React.ReactNode
  children: React.ReactNode
}) {
  const ink = useInk()
  return (
    <View style={[styles.page, { backgroundColor: ink.page }]}>
      <View style={styles.pageInner}>
        <View style={styles.pageHeader}>
          <DocText size="display" tone="primary" weight="semibold">
            {title}
          </DocText>
          {lede ? (
            <DocText size="lead" tone="tertiary" style={styles.lede}>
              {lede}
            </DocText>
          ) : null}
        </View>
        {children}
      </View>
    </View>
  )
}

export function DocSection({
  title,
  description,
  children,
}: {
  title: string
  description?: React.ReactNode
  children: React.ReactNode
}) {
  const ink = useInk()
  return (
    <View style={[styles.section, { borderTopColor: ink.rule }]}>
      <View style={styles.sectionHeader}>
        <DocText size="title" tone="primary" weight="semibold">
          {title}
        </DocText>
        {description ? (
          <DocText tone="tertiary" style={styles.sectionDescription}>
            {description}
          </DocText>
        ) : null}
      </View>
      {children}
    </View>
  )
}

/** Inline code-ish token name */
export function Token({ children }: { children: React.ReactNode }) {
  const ink = useInk()
  return (
    <DocText mono size="caption" tone="primary" style={{ color: ink.primary }}>
      {children}
    </DocText>
  )
}

/** Render children twice: forced light, then forced dark. Wraps on a phone. */
export function ThemePair({
  children,
  minWidth = 320,
}: {
  children: (theme: ResolvedThemeMode) => React.ReactNode
  minWidth?: number
}) {
  return (
    <View style={styles.pair}>
      {(['light', 'dark'] as const).map((theme) => (
        <View key={theme} style={[styles.pairPane, { minWidth }]}>
          <ThemeProvider theme={theme} onThemeChange={() => {}}>
            <PairPane theme={theme}>{children(theme)}</PairPane>
          </ThemeProvider>
        </View>
      ))}
    </View>
  )
}

function PairPane({ theme, children }: { theme: ResolvedThemeMode; children: React.ReactNode }) {
  const ink = useInk()
  return (
    <View
      style={[
        styles.pairInner,
        {
          backgroundColor: colors.bg[theme].default,
          borderColor: theme === 'light' ? colors.border.light.default : colors.border.dark.subtle,
        },
      ]}
    >
      <DocText size="caption" weight="medium" tone="tertiary" style={{ marginBottom: 12, color: ink.tertiary }}>
        {theme === 'light' ? 'Light theme' : 'Dark theme'}
      </DocText>
      {children}
    </View>
  )
}

// ---------------------------------------------------------------------------
// Colour pieces
// ---------------------------------------------------------------------------

function ContrastBadge({ ratio, label }: { ratio: number | null; label?: string }) {
  const ink = useInk()
  if (ratio === null) return null
  const grade = ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA large' : '—'
  return (
    <DocText mono size="caption" tone="tertiary" style={{ color: ink.tertiary }}>
      {label ? `${label} ` : ''}
      {ratio.toFixed(2)} {grade}
    </DocText>
  )
}

/** One ramp as a horizontal strip, Radix-style: step, swatch, hex, contrast. */
export function RampStrip({ name, ramp, note }: { name: string; ramp: Record<string, string>; note?: string }) {
  const ink = useInk()
  return (
    <View style={styles.ramp}>
      <View style={styles.rampLabel}>
        <Token>{name}</Token>
        {note ? (
          <DocText size="caption" tone="tertiary">
            {note}
          </DocText>
        ) : null}
      </View>
      <View style={styles.rampCells}>
        {Object.entries(ramp).map(([step, hex]) => {
          const onWhite = contrast(hex, '#ffffff') ?? 0
          const onInk = contrast(hex, colors.gray[900]) ?? 0
          const textOn = onWhite >= onInk ? '#ffffff' : colors.gray[900]
          return (
            <View key={step} style={styles.rampCell}>
              <View
                style={[
                  styles.rampSwatch,
                  { backgroundColor: hex, borderColor: ink.hairline },
                ]}
              >
                <RNText style={[styles.rampStep, { color: textOn }]}>{step}</RNText>
              </View>
              <DocText mono size="caption" tone="tertiary">
                {hex}
              </DocText>
            </View>
          )
        })}
      </View>
    </View>
  )
}

/** A semantic alias group (text / bg / border / fg / icon) for one theme */
export function AliasTable({
  group,
  theme,
  keys,
}: {
  group: 'text' | 'bg' | 'border' | 'fg' | 'icon'
  theme: ResolvedThemeMode
  keys?: string[]
}) {
  const ink = useInk()
  const table = colors[group][theme] as Record<string, string>
  const names = keys ?? Object.keys(table)
  const page = colors.bg[theme].default
  return (
    <View>
      {names.map((key) => {
        const value = table[key]
        const step = rampStepOf(value)
        const ratio = group === 'bg' ? null : contrast(value, page)
        return (
          <View key={key} style={[styles.aliasRow, { borderBottomColor: ink.hairline }]}>
            <AliasSample group={group} value={value} theme={theme} />
            <View style={styles.aliasName}>
              <Token>
                {group}.{key}
              </Token>
              <DocText mono size="caption" tone="tertiary">
                {step ?? value}
              </DocText>
            </View>
            <View style={styles.aliasRatio}>
              <ContrastBadge ratio={ratio} />
            </View>
          </View>
        )
      })}
    </View>
  )
}

function AliasSample({
  group,
  value,
  theme,
}: {
  group: 'text' | 'bg' | 'border' | 'fg' | 'icon'
  value: string
  theme: ResolvedThemeMode
}) {
  const box: ViewStyle = { width: 40, height: 28, borderRadius: radiusScale.md }
  if (group === 'text') {
    // Inverse text (quaternary) is shown on the ink it is meant to sit on.
    const inverse = value === colors.text[theme].quaternary
    return (
      <View style={[box, styles.center, inverse && { backgroundColor: colors.text[theme].primary }]}>
        <RNText style={{ color: value, fontFamily: 'Roboto', fontSize: 17, fontWeight: '600' }}>Aa</RNText>
      </View>
    )
  }
  if (group === 'border') {
    return <View style={[box, { borderWidth: 2, borderColor: value }]} />
  }
  if (group === 'bg') {
    return (
      <View
        style={[
          box,
          {
            backgroundColor: value,
            borderWidth: 1,
            borderColor: theme === 'light' ? colors.border.light.default : colors.border.dark.subtle,
          },
        ]}
      />
    )
  }
  return (
    <View style={[box, styles.center]}>
      <View style={{ width: 14, height: 14, borderRadius: 999, backgroundColor: value }} />
    </View>
  )
}

// ---------------------------------------------------------------------------

export const docStyles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  stack: { gap: 12 },
})

const styles = StyleSheet.create({
  page: { minHeight: '100%' as unknown as number },
  pageInner: {
    width: '100%',
    maxWidth: 1120,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 64,
  },
  pageHeader: { gap: 8, marginBottom: 32 },
  lede: { maxWidth: 680 },
  section: { borderTopWidth: 1, paddingTop: 24, marginBottom: 48 },
  sectionHeader: { gap: 6, marginBottom: 20 },
  sectionDescription: { maxWidth: 680 },
  pair: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  pairPane: { flexGrow: 1, flexShrink: 1, flexBasis: 0 },
  pairInner: { borderWidth: 1, borderRadius: radiusScale.lg, padding: 20 },
  ramp: { marginBottom: 20, gap: 8 },
  rampLabel: { flexDirection: 'row', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' },
  rampCells: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  rampCell: { flexGrow: 1, flexBasis: 72, minWidth: 64, gap: 4 },
  rampSwatch: {
    height: 52,
    borderRadius: radiusScale.md,
    borderWidth: 1,
    justifyContent: 'flex-end',
    padding: 6,
  },
  rampStep: { fontFamily: mono, fontSize: 11, fontWeight: '600' },
  aliasRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  aliasName: { flex: 1, gap: 2 },
  aliasRatio: { alignItems: 'flex-end' },
  center: { alignItems: 'center', justifyContent: 'center' },
})
