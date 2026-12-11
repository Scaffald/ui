import { StyleSheet } from 'react-native'
import { spacing } from '../../tokens/spacing'
import { defaultTheme, type Theme } from '../../theme/createTheme'
import type { ResolvedThemeMode } from '../../tokens/colors'
import type { CheckboxColor, CheckboxSize } from './Checkbox.types'

export const staticStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  pressable: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[8],
    // Without this the row is as wide as its label on one line, and a long
    // label runs off a phone instead of wrapping (Scaffald/SaaS#1222).
    flexShrink: 1,
  },
  checkboxWrapper: {
    // Wrapper for checkbox with optional top padding for alignment
  },
  checkboxBox: {
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    flexDirection: 'column',
    flex: 1,
    gap: spacing[4], // 4px gap between label and helper text
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  // The label, "(optional)" and helper line are drawn by SelectionLabel and
  // HelperText, which read the theme. These three are no longer used by the
  // kit; they stay for direct importers, in the kit's own typeface.
  /** @deprecated Unused: SelectionLabel sets the label from the theme. */
  label: {
    fontFamily: defaultTheme.typography.bodyMedium.fontFamily,
    fontWeight: defaultTheme.typography.bodyMedium.fontWeight,
  },
  /** @deprecated Unused: SelectionLabel sets the label from the theme. */
  optionalText: {
    fontFamily: defaultTheme.typography.body.fontFamily,
    fontWeight: defaultTheme.typography.body.fontWeight,
  },
  /** @deprecated Unused: HelperText sets the helper line from the theme. */
  helperText: {
    fontFamily: defaultTheme.typography.body.fontFamily,
    fontWeight: defaultTheme.typography.body.fontWeight,
  },
  disabled: {
    opacity: 0.5,
  },
})

const sizeConfigs = {
  sm: {
    size: 16,
    iconSize: 12,
    radius: 'xxs',
  },
  md: {
    size: 20,
    iconSize: 14,
    radius: 'xs',
  },
} as const

export function getCheckboxSizeConfig(size: CheckboxSize, tokens: Theme = defaultTheme) {
  const { radius, ...config } = sizeConfigs[size]
  // The corner is a name on the theme's scale, so a brand's radii reach it.
  // It stops at a quarter of the box, or a brand with round corners would draw
  // a checkbox as a circle, which is what a radio button looks like.
  return { ...config, borderRadius: Math.min(tokens.borderRadius[radius], config.size / 4) }
}

/**
 * @deprecated Checkbox now takes its colours from the controls family's
 * `selectionColors` (Button/interaction.ts), which reads the theme for every
 * state. Kept for any caller that imported it directly.
 */
export function getCheckboxColorConfig(
  error: boolean,
  isCheckedOrIndeterminate: boolean,
  color: CheckboxColor,
  disabled: boolean,
  theme: ResolvedThemeMode,
  tokens: Theme = defaultTheme
) {
  const { colors } = tokens
  const uncheckedBg = theme === 'light' ? colors.white : 'transparent'

  // Error state overrides color choice
  if (error) {
    return {
      border: colors.border[theme].error,
      background: isCheckedOrIndeterminate ? colors.error[600] : uncheckedBg,
      backgroundHover: isCheckedOrIndeterminate ? colors.error[700] : colors.error[50],
      iconColor: colors.white,
    }
  }

  // Primary color
  if (color === 'primary') {
    return {
      border: disabled
        ? colors.border[theme].disabled
        : isCheckedOrIndeterminate
          ? colors.primary[600]
          : colors.border[theme].default,
      background: isCheckedOrIndeterminate
        ? disabled
          ? colors.primary[200]
          : colors.primary[600]
        : uncheckedBg,
      backgroundHover: isCheckedOrIndeterminate ? colors.primary[700] : colors.gray[50],
      iconColor: colors.white,
    }
  }

  // Gray color
  return {
    border: disabled
      ? colors.border[theme].disabled
      : isCheckedOrIndeterminate
        ? colors.gray[700]
        : colors.border[theme].default,
    background: isCheckedOrIndeterminate
      ? disabled
        ? colors.gray[200]
        : colors.gray[700]
      : uncheckedBg,
    backgroundHover: isCheckedOrIndeterminate ? colors.gray[800] : colors.gray[50],
    iconColor: colors.white,
  }
}
