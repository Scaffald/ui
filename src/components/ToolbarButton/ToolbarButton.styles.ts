/**
 * ToolbarButton styles
 * iOS 26 toolbar button styling
 */

import type { ViewStyle, TextStyle } from 'react-native'
import { defaultTheme, type Theme } from '../../theme/createTheme'
import { fontWeight } from '../../tokens/typography'
import { spacing } from '../../tokens/spacing'
import { accentFill, neutralStates } from '../Button/interaction'
import type { ResolvedThemeMode } from '../../tokens/colors'

export interface ToolbarButtonStyleConfig {
  /** Icon button touch target */
  iconButton: ViewStyle
  /** Text button container */
  textButton: ViewStyle
  /** Filled button container */
  filledButton: ViewStyle
  /** Back button container */
  backButton: ViewStyle
  /** Text label style */
  textLabel: TextStyle
  /** Filled button label */
  filledLabel: TextStyle
  /** Back button label */
  backLabel: TextStyle
  /** Back chevron text */
  backChevron: TextStyle
  /** Default tint color */
  tintColor: string
  /** Default icon color */
  iconColor: string
  /** Hovered ground (web) for the quiet variants */
  hoverBg: string
  /** Pressed ground for the quiet variants */
  pressedBg: string
  /** Hovered / pressed fill for the filled variant */
  filledHoverBg: string
  filledPressedBg: string
}

export function getToolbarButtonStyles(
  theme: ResolvedThemeMode,
  tokens: Theme = defaultTheme
): ToolbarButtonStyleConfig {
  const { colors, borderRadius, fontSize, lineHeight } = tokens
  // Teal, the interactive accent (Scaffald/SaaS#983) — not iOS system blue.
  const tintColor = colors.text[theme].emphasis
  const iconColor = colors.icon[theme].default
  // The filled pill wears the family's accent fill, not the text tint: white
  // on the dark theme's light teal (primary[300]) was 2.4:1.
  const accent = accentFill(theme, tokens)
  const neutral = neutralStates(theme, tokens)

  const iconButton: ViewStyle = {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.xs,
  }

  const textButton: ViewStyle = {
    height: 44,
    paddingHorizontal: spacing[12],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.xs,
  }

  const filledButton: ViewStyle = {
    height: 32,
    paddingHorizontal: spacing[12],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.xs,
    backgroundColor: accent.fill,
  }

  const backButton: ViewStyle = {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
    paddingLeft: spacing[4],
    paddingRight: spacing[10],
    borderRadius: borderRadius.xs,
  }

  const textLabel: TextStyle = {
    fontSize: fontSize.md,
    lineHeight: lineHeight.md,
    fontWeight: fontWeight.medium,
    color: tintColor,
  }

  const filledLabel: TextStyle = {
    fontSize: fontSize.md,
    lineHeight: lineHeight.md,
    fontWeight: fontWeight.semibold,
    color: accent.on,
  }

  const backLabel: TextStyle = {
    fontSize: fontSize.md,
    lineHeight: lineHeight.md,
    fontWeight: fontWeight.medium,
    color: tintColor,
  }

  /** @deprecated The chevron is a drawn icon now; kept for the style shape. */
  const backChevron: TextStyle = {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.regular,
    color: tintColor,
  }

  return {
    iconButton,
    textButton,
    filledButton,
    backButton,
    textLabel,
    filledLabel,
    backLabel,
    backChevron,
    tintColor,
    iconColor,
    hoverBg: neutral.hover,
    pressedBg: neutral.pressed,
    filledHoverBg: accent.hover,
    filledPressedBg: accent.pressed,
  }
}
