/**
 * Heading component
 *
 * Semantic heading component (H1-H6) with design system typography tokens.
 */

import { useMemo } from 'react'
import { Text, Platform, type TextStyle, type AccessibilityRole } from 'react-native'
import type {
  HeadingProps,
  HeadingLevel,
  H1Props,
  H2Props,
  H3Props,
  H4Props,
  H5Props,
  H6Props,
  TextWeight,
} from './Typography.types'
import { letterSpacing } from '../../tokens/typography'
import { defaultTheme, type Theme } from '../../theme/createTheme'
import { useThemeContext } from '../../theme'
import { maxFontSizeMultiplier } from '../../tokens/typography'
import { getTypographyFont, resolveTypographyColor } from './Typography.styles'

/**
 * Get typography values for a heading level
 */
const getHeadingStyle = (
  level: HeadingLevel,
  weight?: TextWeight,
  serif?: boolean,
  tokens: Theme = defaultTheme
): TextStyle => {
  const { fontSize, lineHeight } = tokens
  const sizes: Record<HeadingLevel, number> = {
    1: fontSize.h1,
    2: fontSize.h2,
    3: fontSize.h3,
    4: fontSize.h4,
    5: fontSize.h5,
    6: fontSize.h6,
  }

  const lineHeights: Record<HeadingLevel, number> = {
    1: lineHeight.h1,
    2: lineHeight.h2,
    3: lineHeight.h3,
    4: lineHeight.h4,
    5: lineHeight.h5,
    6: lineHeight.h6,
  }

  // Optical tracking: tighter as the size grows (see tokens/typography.ts)
  const letterSpacings: Record<HeadingLevel, number> = {
    1: letterSpacing.largeTitle, // -0.8 at 42
    2: letterSpacing.title1, // -0.45 at 30
    3: letterSpacing.title2, // -0.2 at 22
    4: letterSpacing.title3, // -0.1 at 17
    5: letterSpacing.headline, // 0 at 14
    6: letterSpacing.subheadline, // +0.2 at 11
  }

  // Default weights per level (can be overridden). These were dead code: the
  // `weight` parameter defaulted to 'bold', so every level — h6 included —
  // rendered bold, and an h6 under an h5 had nothing to tell them apart.
  const defaultWeights: Record<HeadingLevel, TextWeight> = {
    1: 'bold',
    2: 'bold',
    3: 'semibold',
    4: 'semibold',
    5: 'semibold',
    6: 'medium',
  }

  const resolvedWeight = weight || defaultWeights[level]

  return {
    // `heading: true` — resolves to the display serif on web, Roboto on native.
    ...getTypographyFont(resolvedWeight, { serif, heading: true }, tokens),
    fontSize: sizes[level],
    lineHeight: lineHeights[level],
    letterSpacing: letterSpacings[level],
  }
}

/**
 * Heading component
 *
 * @example
 * <Heading level={1}>Page Title</Heading>
 * <Heading level={2} weight="medium">Section</Heading>
 */
export function Heading({
  level,
  weight,
  serif,
  color,
  align,
  selectable = false,
  style,
  children,
  accessibilityRole,
  ...textProps
}: HeadingProps) {
  const { theme, tokens } = useThemeContext()
  const computedStyle = useMemo<TextStyle>(() => {
    const baseStyle = getHeadingStyle(level, weight, serif, tokens)

    return {
      ...baseStyle,
      color: resolveTypographyColor(color, theme, undefined, tokens),
      textAlign: align,
    }
  }, [level, weight, serif, color, align, theme, tokens])

  // On web, we use accessibilityRole to convey heading semantics
  // React Native Web will render this appropriately
  const role: AccessibilityRole = accessibilityRole || 'header'

  return (
    <Text
      style={[computedStyle, style]}
      selectable={selectable}
      accessibilityRole={role}
      // A heading starts large; past 2x it breaks mid-word on a phone (#1548).
      maxFontSizeMultiplier={maxFontSizeMultiplier.title}
      // Web-specific: aria-level for heading hierarchy
      {...(Platform.OS === 'web' && { 'aria-level': level })}
      {...textProps}
    >
      {children}
    </Text>
  )
}

/**
 * H1 component - largest heading
 */
export function H1(props: H1Props) {
  return <Heading {...props} level={1} />
}

/**
 * H2 component
 */
export function H2(props: H2Props) {
  return <Heading {...props} level={2} />
}

/**
 * H3 component
 */
export function H3(props: H3Props) {
  return <Heading {...props} level={3} />
}

/**
 * H4 component
 */
export function H4(props: H4Props) {
  return <Heading {...props} level={4} />
}

/**
 * H5 component
 */
export function H5(props: H5Props) {
  return <Heading {...props} level={5} />
}

/**
 * H6 component - smallest heading
 */
export function H6(props: H6Props) {
  return <Heading {...props} level={6} />
}
