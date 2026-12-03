/**
 * Caption component
 *
 * Small helper/caption text for labels, timestamps, etc.
 */

import { useMemo } from 'react'
import { Text, type TextStyle } from 'react-native'
import type { CaptionProps, } from './Typography.types'
import {
  fontSize,
  lineHeight,
  letterSpacing,
  fontWeight as fontWeightTokens,
} from '../../tokens/typography'
import { useThemeContext } from '../../theme'
import { getFontFamily, resolveTypographyColor } from './Typography.styles'

/**
 * Caption component
 *
 * @example
 * // Default caption (muted / tertiary color)
 * <Caption>Last updated 2 hours ago</Caption>
 *
 * // Uppercase eyebrow above a section or metric
 * <Caption kicker>Open roles</Caption>
 *
 * // Previous example
 * <Caption>Last updated 2 hours ago</Caption>
 *
 * // Primary color caption
 * <Caption color="primary">Important note</Caption>
 *
 * // Bold caption
 * <Caption weight="bold">Section label</Caption>
 */
export function Caption({
  weight,
  kicker = false,
  color,
  align,
  selectable = false,
  style,
  children,
  ...textProps
}: CaptionProps) {
  const { theme } = useThemeContext()
  const computedStyle = useMemo<TextStyle>(() => {
    // A kicker is the 11px uppercase eyebrow; a caption is 12.5px sentence case.
    const resolvedWeight = weight ?? (kicker ? 'semibold' : 'regular')
    return {
      fontFamily: getFontFamily(resolvedWeight),
      fontSize: kicker ? fontSize.xxs : fontSize.xs, // 11 / 12.5
      fontWeight: fontWeightTokens[resolvedWeight],
      lineHeight: kicker ? lineHeight.h6 : lineHeight.xs, // 16 / 19
      letterSpacing: kicker ? letterSpacing.kicker : letterSpacing.caption1,
      ...(kicker ? { textTransform: 'uppercase' as const } : null),
      // Muted by default: tertiary is gray[500] / gray[400], 5.57:1 / 6.50:1 on
      // the page. It was `secondary`, which is body-paragraph colour, so a
      // caption did not read as secondary to the text it annotated.
      color: resolveTypographyColor(color, theme, 'tertiary'),
      textAlign: align,
    }
  }, [weight, kicker, color, align, theme])

  return (
    <Text style={[computedStyle, style]} selectable={selectable} {...textProps}>
      {children}
    </Text>
  )
}
