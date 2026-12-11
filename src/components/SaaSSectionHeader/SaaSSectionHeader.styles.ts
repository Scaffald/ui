/**
 * SaaSSectionHeader component styles
 * All styles mapped from Figma Forsured Design System
 */

import type { ViewStyle, TextStyle } from 'react-native'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { defaultTheme, type Theme } from '../../theme/createTheme'

/**
 * Get container styles
 * Height: 72px (default), 128px (with tabs below)
 */
export function getContainerStyles(tabsBelow: boolean, _theme: ResolvedThemeMode = 'light'): ViewStyle {
  return {
    flexDirection: 'column',
    gap: spacing[0],
    width: '100%',
    paddingVertical: spacing[0],
    minHeight: tabsBelow ? 128 : 72, // From Figma: 72px default, 128px with tabs
  }
}

/**
 * Get header row styles
 */
export function getHeaderRowStyles(): ViewStyle {
  return {
    flexDirection: 'row',
    alignItems: 'center',
    // The right-hand control wraps under the title on a narrow screen
    // instead of squeezing the title to nothing.
    flexWrap: 'wrap',
    columnGap: spacing[16],
    rowGap: spacing[12],
    width: '100%',
    minHeight: 72, // Height from Figma
    paddingVertical: spacing[12],
  }
}

/**
 * Get left section styles (icon + text)
 */
export function getLeftSectionStyles(): ViewStyle {
  return {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 220,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[12],
    minWidth: 0, // Allows flex shrinking
  }
}

/**
 * Get featured icon container styles
 *
 * A quiet tile: the theme's subtle surface with a hairline, at the interface
 * radius. (It was a white tile with a white double ring and a light-only
 * gradient, which in dark mode was a white square on a near-black page.)
 */
export function getFeaturedIconStyles(
  theme: ResolvedThemeMode = 'light',
  { colors, borderRadius }: Theme = defaultTheme
): ViewStyle {
  return {
    width: 36,
    height: 36,
    flexShrink: 0,
    borderRadius: borderRadius.l,
    backgroundColor: colors.bg[theme].subtle,
    borderWidth: 1,
    borderColor: colors.border[theme].default,
    alignItems: 'center',
    justifyContent: 'center',
  }
}

/**
 * Get text container styles
 */
export function getTextContainerStyles(): ViewStyle {
  return {
    flex: 1,
    flexDirection: 'column',
    gap: spacing[2],
    minWidth: 0, // Allows flex shrinking
  }
}

/**
 * Get title text styles
 */
export function getTitleStyles(
  theme: ResolvedThemeMode = 'light',
  { colors, typography, lineHeight }: Theme = defaultTheme
): TextStyle {
  return {
    ...(typography.paragraphLMedium as TextStyle),
    color: colors.text[theme].primary,
    lineHeight: lineHeight.lg,
  }
}

/**
 * Get description text styles
 */
export function getDescriptionStyles(
  theme: ResolvedThemeMode = 'light',
  { colors, typography, lineHeight }: Theme = defaultTheme
): TextStyle {
  return {
    ...(typography.paragraphSRegular as TextStyle),
    color: colors.text[theme].tertiary,
    lineHeight: lineHeight.sm,
  }
}

/**
 * Get actions container styles
 */
export function getActionsContainerStyles(): ViewStyle {
  return {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[8],
    alignItems: 'center',
  }
}

/**
 * Get search container styles
 */
export function getSearchContainerStyles(): ViewStyle {
  return {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 220,
    maxWidth: 320,
  }
}

/**
 * Get time period container styles
 */
export function getTimePeriodContainerStyles(): ViewStyle {
  return {
    flexDirection: 'row',
    gap: spacing[8],
    alignItems: 'center',
  }
}

/**
 * Get sub-header text styles (smaller variant)
 */
export function getSubHeaderTextStyles(
  theme: ResolvedThemeMode = 'light',
  { colors, typography, lineHeight }: Theme = defaultTheme
): TextStyle {
  return {
    ...(typography.paragraphSMedium as TextStyle),
    color: colors.text[theme].primary,
    lineHeight: lineHeight.sm,
  }
}
