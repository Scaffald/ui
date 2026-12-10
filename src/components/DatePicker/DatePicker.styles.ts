/**
 * DatePicker component styles
 * All styles mapped from Figma Forsured Design System
 */

import type { ViewStyle } from 'react-native'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { defaultTheme, type Theme } from '../../theme/createTheme'
import type { DatePickerSize } from './DatePicker.types'

/**
 * Get container styles based on size
 * Matches Figma: Small (312px width), Expanded (822px width)
 */
export function getContainerStyles(
  size: DatePickerSize,
  theme: ResolvedThemeMode = 'light',
  { colors, borderRadius }: Theme = defaultTheme
): ViewStyle {
  // A raised panel: the page surface with a hairline border, so the calendar
  // reads as one object on any ground (it sat edge-less before, and in dark
  // mode dissolved into the page).
  const baseContainer: ViewStyle = {
    backgroundColor: theme === 'dark' ? colors.bg.dark.muted : colors.bg.light.default,
    borderRadius: borderRadius.l,
    borderWidth: 1,
    borderColor: theme === 'dark' ? colors.border.dark.subtle : colors.border.light.default,
    padding: spacing[16],
    gap: spacing[16],
  }

  if (size === 'expanded') {
    return {
      ...baseContainer,
      width: 822, // From Figma expanded size
    alignItems: 'flex-start',
    flexWrap: 'wrap',
      flexDirection: 'row', // Horizontal layout for expanded (presets on left, calendars on right)
    }
  }

  // Small size
  return {
    ...baseContainer,
    width: 314, // DatePickerBase (280) + padding (2 × 16) + border (2 × 1)
  }
}

/**
 * Get calendars container styles (for expanded size with dual calendars)
 * Matches Figma: Two calendars side-by-side with proper spacing
 */
export function getCalendarsContainerStyles(): ViewStyle {
  return {
    flexDirection: 'row',
    gap: spacing[24], // 24px gap between calendars
  }
}

/**
 * Get preset buttons container styles
 * Matches Figma: Vertical layout, 155px width, proper spacing
 */
export function getPresetButtonsContainerStyles(
  theme: ResolvedThemeMode = 'light',
  { colors }: Theme = defaultTheme
): ViewStyle {
  return {
    flexDirection: 'column',
    gap: spacing[2],
    width: 156,
    paddingRight: spacing[16],
    marginRight: spacing[8],
    borderRightWidth: 1,
    borderRightColor: colors.border[theme].subtle,
    alignSelf: 'stretch',
  }
}

/**
 * Get actions container styles
 * Matches Figma: Horizontal layout, 180px width, 12px gap between buttons
 */
export function getActionsContainerStyles(
  theme: ResolvedThemeMode = 'light',
  { colors }: Theme = defaultTheme
): ViewStyle {
  return {
    flexDirection: 'row',
    gap: spacing[8],
    justifyContent: 'flex-end',
    alignSelf: 'stretch',
    width: '100%',
    paddingTop: spacing[12],
    borderTopWidth: 1,
    borderTopColor: colors.border[theme].subtle,
  }
}
