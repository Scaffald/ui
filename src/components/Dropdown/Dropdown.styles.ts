/**
 * Dropdown component styles
 *
 * Every colour reads the theme. The menu was pinned to the light palette —
 * `getDropdownDarkStyles` existed but nothing called it — so in dark mode a
 * white panel opened over the dark page.
 */

import { Platform, type TextStyle, type ViewStyle } from 'react-native'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { defaultTheme, type Theme } from '../../theme/createTheme'
import type { DropdownStyleConfig } from './Dropdown.types'

/**
 * Get dropdown styles for a theme.
 * @param theme resolved theme; defaults to light for older callers
 */
export function getDropdownStyles(
  theme: ResolvedThemeMode = 'light',
  tokens: Theme = defaultTheme
): DropdownStyleConfig {
  const { colors, borderRadius, shadows, boxShadows } = tokens
  const typography = tokens.typography as Record<keyof Theme['typography'], TextStyle>
  const dark = theme === 'dark'
  return {
    // Trigger: the solid menu button ("Actions ▾"). Inverts with the theme so
    // it stays the strongest neutral on either ground.
    trigger: {
      backgroundColor: colors.fg[theme].default,
      minHeight: 36,
      paddingHorizontal: spacing[12],
      paddingVertical: spacing[6],
      borderRadius: borderRadius.l,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing[6],
      ...(Platform.OS === 'web'
        ? ({
            transition: 'background-color 120ms ease-out, box-shadow 120ms ease-out, opacity 120ms ease-out',
            cursor: 'pointer',
          } as unknown as ViewStyle)
        : shadows.button),
    },
    triggerText: {
      fontFamily: typography.smallMedium.fontFamily,
      fontSize: typography.smallMedium.fontSize,
      fontWeight: typography.smallMedium.fontWeight,
      lineHeight: typography.smallMedium.lineHeight,
      color: colors.text[theme].quaternary, // inverse text on the solid fill
      textAlign: 'center',
    },
    // Menu panel: a raised surface one step above the page, hairline border,
    // 4px inset so the item highlight reads as a rounded pill inside it.
    menu: {
      backgroundColor: dark ? colors.bg.dark.muted : colors.bg.light.default,
      borderWidth: 1,
      borderColor: dark ? colors.border.dark.subtle : colors.border.light.default,
      borderRadius: borderRadius.l,
      padding: spacing[4],
      width: 246,
      ...(Platform.OS === 'web'
        ? ({ boxShadow: boxShadows.l } as unknown as ViewStyle)
        : shadows.l),
    },
    section: {
      width: '100%',
    },
    sectionHeading: {
      fontFamily: typography.captionMedium.fontFamily,
      fontSize: typography.captionMedium.fontSize,
      fontWeight: typography.captionMedium.fontWeight,
      lineHeight: typography.captionMedium.lineHeight,
      color: colors.text[theme].tertiary,
      paddingHorizontal: spacing[8],
      paddingTop: spacing[8],
      paddingBottom: spacing[4],
    },
    item: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing[8],
      paddingHorizontal: spacing[8],
      minHeight: 32,
      paddingVertical: spacing[6],
      borderRadius: borderRadius.m,
      width: '100%',
      ...(Platform.OS === 'web'
        ? ({ transition: 'background-color 80ms ease-out', cursor: 'pointer', outlineStyle: 'none' } as unknown as ViewStyle)
        : null),
    },
    itemText: {
      fontFamily: typography.body.fontFamily,
      fontSize: typography.body.fontSize,
      fontWeight: typography.body.fontWeight,
      lineHeight: typography.small.lineHeight,
      color: colors.text[theme].primary,
      flex: 1,
    },
    divider: {
      height: 1,
      backgroundColor: dark ? colors.border.dark.subtle : colors.border.light.subtle,
      marginHorizontal: -spacing[4],
      marginVertical: spacing[4],
    },
    checkbox: {
      width: 16,
      height: 16,
      borderWidth: 1,
      borderColor: colors.border[theme].emphasis,
      borderRadius: borderRadius.xs,
      alignItems: 'center',
      justifyContent: 'center',
    },
    checkboxChecked: {
      backgroundColor: colors.fg[theme].selected,
      borderColor: colors.fg[theme].selected,
    },
    avatar: {
      width: 20,
      height: 20,
      borderRadius: borderRadius.max,
      backgroundColor: colors.bg[theme].emphasis,
      overflow: 'hidden',
    },
    badge: {
      paddingHorizontal: spacing[6],
      paddingVertical: spacing[0],
      borderRadius: borderRadius.max,
      backgroundColor: colors.bg[theme].emphasis,
      minWidth: 20,
      alignItems: 'center',
      justifyContent: 'center' as const,
    },
    badgeText: {
      fontFamily: typography.captionMedium.fontFamily,
      fontSize: typography.captionMedium.fontSize,
      fontWeight: typography.captionMedium.fontWeight,
      lineHeight: typography.captionMedium.lineHeight,
      color: colors.text[theme].secondary,
    },
    shortcut: {
      fontFamily: typography.caption.fontFamily,
      fontSize: typography.caption.fontSize,
      fontWeight: typography.caption.fontWeight,
      lineHeight: typography.caption.lineHeight,
      color: colors.text[theme].tertiary,
      paddingLeft: spacing[8],
    },
    submenuArrow: {
      width: 16,
      height: 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
    itemHover: {
      backgroundColor: dark ? colors.bg.dark.emphasis : colors.bg.light.muted,
    },
    itemActive: {
      backgroundColor: colors.bg[theme].selected,
    },
    iconColor: colors.icon[theme].muted,
    caretColor: colors.text[theme].quaternary,
  }
}

/**
 * Get dark mode dropdown styles
 * @deprecated Use `getDropdownStyles('dark')`.
 */
export function getDropdownDarkStyles(tokens: Theme = defaultTheme): DropdownStyleConfig {
  return getDropdownStyles('dark', tokens)
}
