/**
 * DatePickerDay component styles
 * All styles mapped from Figma Forsured Design System
 */

import type { ViewStyle, TextStyle } from 'react-native'
import { Platform } from 'react-native'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { defaultTheme, type Theme } from '../../theme/createTheme'
import { fontWeight } from '../../tokens/typography'
import type { DatePickerDayState } from './DatePickerDay.types'

/**
 * Indicator dot size
 */
const INDICATOR_SIZE = 4

const isSelectedState = (state: DatePickerDayState) =>
  state === 'selected' || state === 'selected-left' || state === 'selected-right'

/**
 * Get container styles based on state
 *
 * Selection is the interactive teal (#983), not the near-black fill it was:
 * that inverted to a white block in dark mode and read as a focus artefact.
 * The in-range run is the teal selected tint, and today carries a hairline
 * ring so it is findable without competing with the selection.
 */
export function getContainerStyles(
  state: DatePickerDayState,
  disabled: boolean,
  theme: ResolvedThemeMode = 'light',
  { colors, borderRadius }: Theme = defaultTheme
): ViewStyle {
  const baseContainer: ViewStyle = {
    width: 40,
    height: 40,
    padding: spacing[8],
    borderRadius: borderRadius.l,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: 'transparent',
  }

  if (disabled || state === 'empty') {
    return baseContainer
  }

  if (isSelectedState(state)) {
    const container: ViewStyle = {
      ...baseContainer,
      backgroundColor: colors.fg[theme].selected,
      borderColor: colors.fg[theme].selected,
    }

    if (state === 'selected-left') {
      container.borderTopRightRadius = 0
      container.borderBottomRightRadius = 0
    } else if (state === 'selected-right') {
      container.borderTopLeftRadius = 0
      container.borderBottomLeftRadius = 0
    }

    return container
  }

  if (state === 'middle') {
    return {
      ...baseContainer,
      borderRadius: 0,
      backgroundColor: colors.bg[theme].selected,
      borderColor: colors.bg[theme].selected,
    }
  }

  if (state === 'today') {
    return {
      ...baseContainer,
      borderColor: colors.border[theme].emphasis,
    }
  }

  if (state === 'hover' && Platform.OS === 'web') {
    return {
      ...baseContainer,
      backgroundColor: colors.bg[theme].muted,
    }
  }

  return baseContainer
}

/**
 * Get text styles based on state
 */
export function getTextStyles(
  state: DatePickerDayState,
  disabled: boolean,
  isLabel: boolean,
  theme: ResolvedThemeMode = 'light',
  tokens: Theme = defaultTheme
): TextStyle {
  const { colors, typography } = tokens
  const baseText: TextStyle = {
    ...(isLabel ? typography.captionMedium : typography.paragraphSRegular) as TextStyle,
    textAlign: 'center',
    includeFontPadding: false,
    ...(Platform.OS === 'web' && ({ fontVariantNumeric: 'tabular-nums' } as TextStyle)),
  }

  // Weekday labels are headings, not disabled days.
  if (isLabel) {
    return {
      ...baseText,
      color: colors.text[theme].tertiary,
    }
  }

  if (disabled || state === 'empty') {
    return {
      ...baseText,
      color: colors.text[theme].disabled,
    }
  }

  if (isSelectedState(state)) {
    return {
      ...baseText,
      color: colors.text[theme].quaternary, // inverse text on the teal fill
      ...tokens.font('body', fontWeight.semibold),
    }
  }

  if (state === 'today') {
    return {
      ...baseText,
      color: colors.text[theme].emphasis,
      ...tokens.font('body', fontWeight.semibold),
    }
  }

  if (state === 'middle') {
    return {
      ...baseText,
      color: colors.text[theme].primary,
      ...tokens.font('body', fontWeight.regular),
    }
  }

  return {
    ...baseText,
    color: colors.text[theme].secondary,
    ...tokens.font('body', fontWeight.regular),
  }
}

/**
 * Get indicator styles — a 4px dot under the numeral. Success green, tuned
 * per theme; inverse on a selected day so it stays visible on the fill.
 */
export function getIndicatorStyles(
  theme: ResolvedThemeMode = 'light',
  onSelected = false,
  { colors }: Theme = defaultTheme
): ViewStyle {
  return {
    position: 'absolute',
    bottom: spacing[4],
    left: '50%',
    marginLeft: -INDICATOR_SIZE / 2,
    width: INDICATOR_SIZE,
    height: INDICATOR_SIZE,
    borderRadius: INDICATOR_SIZE / 2,
    backgroundColor: onSelected ? colors.text[theme].quaternary : colors.fg[theme].success,
  }
}
