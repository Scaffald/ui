/**
 * SettingsToggleCard styles
 */

import type { ViewStyle, TextStyle } from 'react-native'
import { spacing } from '../../tokens/spacing'
import type { SettingsToggleCardStyleConfig } from './SettingsToggleCard.types'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { defaultTheme, type Theme } from '../../theme/createTheme'

export function getSettingsToggleCardStyles(
  theme: ResolvedThemeMode,
  enabled: boolean,
  disabled: boolean,
  /** Stack the icon, text and switch: the text has outgrown a row (#1580). */
  stacked = false,
  /** From `useThemeContext().tokens`: the brand's tokens. */
  tokens: Theme = defaultTheme
): SettingsToggleCardStyleConfig {
  const { colors, borderRadius, shadows, fontSize, lineHeight, typography } = tokens
  const isLight = theme === 'light'

  const container: ViewStyle = {
    flexDirection: stacked ? 'column' : 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    padding: spacing[16],
    borderRadius: borderRadius.l,
    backgroundColor: isLight ? colors.bg.light.default : colors.bg.dark.default,
    gap: spacing[16],
    borderWidth: 1,
    // On: the edge steps up one tone. The switch carries the state; the card
    // only acknowledges it (a near-black ring on light read as "selected").
    borderColor: enabled && !disabled
      ? colors.border[theme].emphasis
      : colors.border[theme].default,
    ...(isLight && shadows.xs),
    ...(disabled && {
      opacity: 0.55,
    }),
  }

  const content: ViewStyle = stacked
    ? { alignSelf: 'stretch', gap: spacing[12] }
    : {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing[12],
      }

  const iconContainer: ViewStyle = {
    width: 36,
    height: 36,
    flexShrink: 0,
    borderRadius: borderRadius.l,
    backgroundColor: colors.bg[theme].subtle,
    borderWidth: 1,
    borderColor: colors.border[theme].default,
    justifyContent: 'center',
    alignItems: 'center',
  }

  const textContainer: ViewStyle = {
    // `flex: 1` in a column would collapse the text to nothing.
    ...(stacked ? { alignSelf: 'stretch' } : { flex: 1 }),
    gap: spacing[2],
  }

  const title: TextStyle = {
    fontFamily: typography.bodyMedium.fontFamily,
    fontSize: fontSize.md,
    fontWeight: typography.bodyMedium.fontWeight as TextStyle['fontWeight'],
    lineHeight: lineHeight.sm,
    color: isLight ? colors.text.light.primary : colors.text.dark.primary,
  }

  const description: TextStyle = {
    fontFamily: typography.body.fontFamily,
    fontSize: fontSize.sm,
    fontWeight: typography.body.fontWeight as TextStyle['fontWeight'],
    lineHeight: lineHeight.sm,
    color: colors.text[theme].tertiary,
  }

  return {
    container,
    content,
    iconContainer,
    textContainer,
    title,
    description,
  }
}
