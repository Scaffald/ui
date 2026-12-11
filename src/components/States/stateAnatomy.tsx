/**
 * The shared anatomy of EmptyState and ErrorState: a glyph in a small tile,
 * a title, a line of description, then actions. One spacing rhythm and one
 * type ramp per size, so a table's "no rows", a panel's "nothing yet" and a
 * page's "something went wrong" are visibly the same family.
 */

import type { ReactNode } from 'react'
import { Platform, StyleSheet, Text, View } from 'react-native'
import type { StyleProp, ViewStyle } from 'react-native'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { borderWidth } from '../../tokens/borders'
import { fontWeight, maxFontSizeMultiplier } from '../../tokens/typography'
import { useThemeTokens } from '../../theme'
import { defaultTheme, type Theme } from '../../theme/createTheme'
import type { StateHeadingLevel, StateSize } from './States.types'

/** The metrics on a theme's type scale. */
export function getStateMetrics({ fontSize, lineHeight }: Theme = defaultTheme) {
  return {
    sm: { tile: 32, glyph: 16, title: fontSize.md, titleLh: lineHeight.md, body: fontSize.sm, bodyLh: lineHeight.sm, padV: spacing[16], gapIcon: spacing[8], gapActions: spacing[12], maxWidth: 320 },
    md: { tile: 44, glyph: 20, title: fontSize.lg, titleLh: lineHeight.lg, body: fontSize.md, bodyLh: lineHeight.md, padV: spacing[32], gapIcon: spacing[12], gapActions: spacing[16], maxWidth: 400 },
    lg: { tile: 56, glyph: 24, title: fontSize.xl, titleLh: lineHeight.xl, body: fontSize.md, bodyLh: lineHeight.md, padV: spacing[48], gapIcon: spacing[16], gapActions: spacing[20], maxWidth: 440 },
  } as const
}

/** The metrics on the kit's own type scale; under a brand, read `getStateMetrics(tokens)`. */
export const STATE_METRICS = getStateMetrics()

export function StateTile({
  size,
  bg,
  border,
  children,
}: {
  size: StateSize
  bg: string
  border: string
  children: ReactNode
}) {
  const tokens = useThemeTokens()
  const m = getStateMetrics(tokens)[size]
  return (
    <View
      aria-hidden
      style={{
        width: m.tile,
        height: m.tile,
        borderRadius: tokens.borderRadius.l,
        backgroundColor: bg,
        borderWidth: borderWidth.thin,
        borderColor: border,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: m.gapIcon,
      }}
    >
      {children}
    </View>
  )
}

export function StateTitle({
  size,
  theme,
  headingLevel = size === 'sm' ? 'none' : undefined,
  children,
}: {
  size: StateSize
  headingLevel?: StateHeadingLevel
  theme: ResolvedThemeMode
  children: ReactNode
}) {
  const tokens = useThemeTokens()
  const m = getStateMetrics(tokens)[size]
  return (
    <Text
      accessibilityRole={headingLevel === 'none' ? undefined : 'header'}
      {...(Platform.OS === 'web' && typeof headingLevel === 'number'
        ? ({ 'aria-level': headingLevel } as object)
        : null)}
      // A title, held to the same ceiling as Heading (#1548).
      maxFontSizeMultiplier={maxFontSizeMultiplier.title}
      style={{
        ...tokens.font('body', fontWeight.semibold),
        fontSize: m.title,
        lineHeight: m.titleLh,
        color: tokens.colors.text[theme].primary,
        textAlign: 'center',
        maxWidth: m.maxWidth,
      }}
    >
      {children}
    </Text>
  )
}

export function StateDescription({
  size,
  theme,
  children,
}: {
  size: StateSize
  theme: ResolvedThemeMode
  children: ReactNode
}) {
  const tokens = useThemeTokens()
  const m = getStateMetrics(tokens)[size]
  return (
    <Text
      style={{
        fontFamily: tokens.fontFamily.body,
        fontSize: m.body,
        lineHeight: m.bodyLh,
        color: tokens.colors.text[theme].tertiary,
        textAlign: 'center',
        marginTop: spacing[4],
        maxWidth: m.maxWidth,
      }}
    >
      {children}
    </Text>
  )
}

export function stateContainer(size: StateSize, style?: StyleProp<ViewStyle>): StyleProp<ViewStyle> {
  return [
    styles.container,
    { paddingVertical: STATE_METRICS[size].padV },
    style,
  ]
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[16],
    alignSelf: 'stretch',
  },
})
