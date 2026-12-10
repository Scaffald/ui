/**
 * Tooltip component styles
 * Style generation functions using design tokens
 */

import type { TooltipStyleConfig, TooltipColor, TooltipType } from './Tooltip.types'
import { spacing, padding } from '../../tokens/spacing'
import { borderWidth } from '../../tokens/borders'
import { defaultTheme, type Theme } from '../../theme/createTheme'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { getShadowStyle } from '../Card/surface'
import type { ViewStyle, TextStyle } from 'react-native'

/**
 * Get tooltip style configuration based on type and color
 */
/**
 * Tooltip colours per theme.
 *
 * `gray` (the default) is the inverse chip: near-black with white text in
 * light, so it reads over any content; in dark a raised warm grey with a
 * hairline, since a white chip on a dark page shouts. `primary` is the teal
 * tint in light and the selected-teal wash in dark.
 */
export function getTooltipColors(
  color: TooltipColor,
  theme: ResolvedThemeMode = 'light',
  { colors }: Theme = defaultTheme
): { background: string; text: string; secondaryText: string; action: string; border?: string } {
  if (color === 'primary') {
    return theme === 'dark'
      ? {
          background: colors.bg.dark.selected,
          text: colors.primary[50],
          secondaryText: colors.primary[100],
          action: colors.primary[200],
          border: colors.primary[700],
        }
      : {
          background: colors.primary[50],
          text: colors.primary[900],
          secondaryText: colors.primary[800],
          action: colors.text.light.emphasis,
          border: colors.primary[100],
        }
  }
  return theme === 'dark'
    ? {
        background: colors.bg.dark.emphasis,
        text: colors.text.dark.primary,
        secondaryText: colors.text.dark.secondary,
        action: colors.text.dark.emphasis,
        border: colors.border.dark.muted,
      }
    : {
        background: colors.gray[900],
        text: colors.white,
        secondaryText: colors.gray[200],
        action: colors.primary[200],
      }
}

export function getTooltipStyles(
  type: TooltipType,
  color: TooltipColor,
  theme: ResolvedThemeMode = 'light',
  tokens: Theme = defaultTheme
): TooltipStyleConfig {
  const { borderRadius, typographyVariants } = tokens
  const isRich = type === 'rich'
  const tone = getTooltipColors(color, theme, tokens)

  // Color tokens
  const backgroundColor = tone.background
  const textColor = tone.text
  const arrowColor = tone.background
  const actionButtonTextColor = tone.action

  // Padding based on type: a compact chip, or a 12px card for rich content
  const horizontalPadding = isRich ? padding[12] : padding[8]
  const verticalPadding = isRich ? padding[12] : padding[4]

  // Container styles
  const container: ViewStyle = {
    position: 'absolute',
    zIndex: 9999,
    elevation: 9999, // Android
    maxWidth: 320, // Max width from design
  }

  // Content container styles
  const content: ViewStyle = {
    backgroundColor,
    borderRadius: isRich ? borderRadius.l : borderRadius.m,
    overflow: 'hidden',
    ...(tone.border ? { borderWidth: borderWidth.thin, borderColor: tone.border } : null),
    ...getShadowStyle(isRich ? 'l' : 's', tokens),
  }

  // Default content styles (single text content)
  const defaultContent: ViewStyle = {
    paddingHorizontal: horizontalPadding,
    paddingVertical: verticalPadding,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  }

  // Rich content styles (title + description + actions)
  const richContent: ViewStyle = {
    paddingHorizontal: horizontalPadding,
    paddingVertical: verticalPadding,
    flexDirection: 'column',
    gap: spacing[8], // 8px gap between sections
    alignItems: 'flex-start',
  }

  // Rich title text style
  const richTitle: TextStyle = {
    fontFamily: typographyVariants.paragraphSMedium.fontFamily,
    fontSize: typographyVariants.paragraphSMedium.fontSize,
    fontWeight: typographyVariants.paragraphSMedium.fontWeight as TextStyle['fontWeight'],
    lineHeight: typographyVariants.paragraphSMedium.lineHeight,
    letterSpacing: 0, // Convert string to number for React Native
    color: textColor,
  }

  // Rich description text style
  const richDescription: TextStyle = {
    ...(typographyVariants.captionRegular as TextStyle),
    color: tone.secondaryText,
  }

  // Actions container style
  const richActions: ViewStyle = {
    flexDirection: 'row',
    gap: spacing[12], // 12px gap between buttons
    alignItems: 'center',
    paddingTop: spacing[4],
    paddingBottom: 0,
    paddingHorizontal: 0,
  }

  // Action button style
  const actionButton: ViewStyle = {
    padding: 0,
    minHeight: 0,
    backgroundColor: 'transparent',
    borderRadius: borderRadius.s,
  }

  // Action button text style
  const actionButtonText: TextStyle = {
    ...(typographyVariants.paragraphSMedium as TextStyle), // 14px, 20px line-height, medium weight
    color: actionButtonTextColor,
    textAlign: 'center',
  }

  // Arrow container style (will be positioned by TooltipArrow component)
  const arrow: ViewStyle = {
    width: 13, // Arrow width from design
    height: 6, // Arrow height from design
    backgroundColor: arrowColor,
  }

  return {
    container,
    content,
    defaultContent,
    richContent,
    richTitle,
    richDescription,
    richActions,
    actionButton,
    actionButtonText,
    arrow,
    backgroundColor,
    textColor,
    arrowColor,
  }
}

/**
 * Get text style for default tooltip content
 */
export function getDefaultTooltipTextStyle(
  color: TooltipColor,
  theme: ResolvedThemeMode = 'light',
  tokens: Theme = defaultTheme
): TextStyle {
  const { typographyVariants } = tokens
  const textColor = getTooltipColors(color, theme, tokens).text

  return {
    ...(typographyVariants.captionRegular as TextStyle), // 12px, 16px line-height, regular weight
    color: textColor,
    flex: 1,
    flexShrink: 1,
    minWidth: 0,
  }
}

