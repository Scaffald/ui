/**
 * SettingsSectionHeader styles
 */

import type { ViewStyle, TextStyle } from 'react-native'
import { spacing } from '../../tokens/spacing'
import { fontWeight } from '../../tokens/typography'
import type { SettingsSectionHeaderStyleConfig } from './SettingsSectionHeader.types'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { defaultTheme, type Theme } from '../../theme/createTheme'

export function getSettingsSectionHeaderStyles(
  theme: ResolvedThemeMode,
  tokens: Theme = defaultTheme
): SettingsSectionHeaderStyleConfig {
  const { colors, borderRadius, fontSize, lineHeight, typography } = tokens
  const container: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[12],
    paddingVertical: spacing[12],
  }

  const iconContainer: ViewStyle = {
    // Same tile as SaaSSectionHeader and SettingsToggleCard.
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
    flex: 1,
    gap: spacing[2],
  }

  const title: TextStyle = {
    fontFamily: typography.bodyMedium.fontFamily,
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    lineHeight: lineHeight.lg,
    color: colors.text[theme].primary,
  }

  const description: TextStyle = {
    fontFamily: typography.body.fontFamily,
    fontSize: fontSize.md,
    fontWeight: typography.body.fontWeight as TextStyle['fontWeight'],
    lineHeight: lineHeight.sm,
    color: colors.text[theme].tertiary,
  }

  return {
    container,
    iconContainer,
    textContainer,
    title,
    description,
  }
}
