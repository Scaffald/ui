import type { TextStyle, ViewStyle } from 'react-native'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { defaultTheme, type Theme } from '../../theme/createTheme'
import { spacing } from '../../tokens/spacing'
import { fontWeight } from '../../tokens/typography'

export interface AssessmentOptionCardStyleConfig {
  container: ViewStyle
  text: TextStyle
}

export function getAssessmentOptionCardStyles(
  isSelected: boolean,
  disabled: boolean,
  theme: ResolvedThemeMode,
  /** From `useThemeTokens()`: the brand's colours, sizes and corners. */
  tokens: Theme = defaultTheme
): AssessmentOptionCardStyleConfig {
  const { colors, borderRadius, fontSize } = tokens
  const container: ViewStyle = {
    // A 1px edge that turns teal when chosen, over the theme's selected wash.
    // The 2px edge doubled every card's weight whether chosen or not; the
    // dark border token is a 3.4:1 control edge, so the resting card takes
    // the quieter step there.
    borderWidth: 1,
    borderRadius: borderRadius.xl,
    padding: spacing[16],
    borderColor: isSelected
      ? colors.border[theme].selected
      : theme === 'dark'
        ? colors.border.dark.muted
        : colors.border.light.default,
    backgroundColor: isSelected ? colors.bg[theme].selected : colors.bg[theme].default,
    opacity: disabled ? 0.5 : 1,
  }

  const text: TextStyle = {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
    color: colors.text[theme].primary,
  }

  return { container, text }
}
