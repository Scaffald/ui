/**
 * SidebarMenuItem component styles
 * Style factory functions for sidebar menu items
 */

import type { ViewStyle, TextStyle } from 'react-native'
import { Platform } from 'react-native'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { fontWeight } from '../../tokens/typography'
import { NAV_TRANSITION } from '../Tabs/navInteraction'
import type { SidebarItemType, SidebarItemState } from './Sidebar.types'
import { defaultTheme, type Theme } from '../../theme/createTheme'

export interface SidebarMenuItemStyleConfig {
  item: ViewStyle
  headingContainer: ViewStyle
  headingText: TextStyle
  dividerContainer: ViewStyle
  textContainer: ViewStyle
  label: TextStyle
  labelWithSupport: TextStyle
  supportingText: TextStyle
  trailing: ViewStyle
  badge: ViewStyle
  badgeText: TextStyle
  countText: TextStyle
  ctaButton: ViewStyle
  ctaButtonText: TextStyle
  submenu: ViewStyle
}

/**
 * Get sidebar menu item styles based on type, state, theme, and other props
 */
export function getSidebarMenuItemStyles(
  type: SidebarItemType,
  state: SidebarItemState,
  theme: ResolvedThemeMode,
  collapsed: boolean,
  activeColor: string,
  /**
   * 'tint' (the main variant): the active row is a teal wash with teal text,
   * the way Linear and Radix mark the current page — a solid fill on every
   * screen's nav is louder than the page it sits beside. 'solid': the
   * legacy themed variants keep their brand-coloured fill.
   */
  activeTone: 'tint' | 'solid' = 'solid',
  /** From `useThemeTokens()`: the brand's tokens. */
  tokens: Theme = defaultTheme
): SidebarMenuItemStyleConfig {
  const { colors, borderRadius, lineHeight, typography } = tokens
  const isLight = theme === 'light'
  const tint = activeTone === 'tint'

  // Base item styles with improved aesthetics
  const item: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[10],
    // 36 on a pointer screen (Linear/Radix density), 44 where it is tapped.
    minHeight: Platform.OS === 'web' ? 36 : 44,
    paddingHorizontal: spacing[10],
    paddingVertical: spacing[6],
    marginHorizontal: spacing[8],
    borderRadius: borderRadius.l,
    ...(collapsed && { justifyContent: 'center' as const }),
    ...(Platform.OS === 'web' && ({
      transition: NAV_TRANSITION,
      cursor: state === 'disabled' ? 'not-allowed' : 'pointer',
    } as ViewStyle)),
  }

  if (state === 'active') {
    item.backgroundColor = tint ? colors.bg[theme].selected : activeColor
  } else if (state === 'hover') {
    item.backgroundColor = colors.bg[theme].muted
  }

  // Child type indentation
  if (type === 'child') {
    item.marginLeft = collapsed ? spacing[8] : spacing[24] + spacing[12]
  }

  // Double type spacing (user profile) with improved spacing
  if (type === 'double') {
    item.minHeight = 60
    item.paddingVertical = spacing[10]
    item.paddingHorizontal = spacing[16]
  }

  // Heading container styles
  const headingContainer: ViewStyle = {
    paddingTop: spacing[16],
    paddingBottom: spacing[4],
    paddingHorizontal: spacing[16] + spacing[2],
  }

  // Heading text styles
  // A section heading in the sidebar is a kicker — the one place besides the
  // eyebrow over a title or a figure (Scaffald/SaaS#1538).
  const headingText: TextStyle = {
    fontFamily: typography.caption.fontFamily,
    ...(typography.kicker as TextStyle),
    color: colors.text[theme].tertiary,
  }

  // Divider container styles
  const dividerContainer: ViewStyle = {
    height: 1,
    marginHorizontal: spacing[12],
    marginVertical: spacing[8],
    borderTopWidth: 1,
    borderTopColor: isLight ? colors.border.light.default : colors.border.dark.default,
  }

  // Text container styles
  const textContainer: ViewStyle = {
    flex: 1,
    gap: spacing[2],
    minWidth: 0, // Ensure text can shrink
  }

  // Get text color based on state
  const getTextColor = (): string => {
    if (state === 'disabled') {
      return isLight ? colors.text.light.disabled : colors.text.dark.disabled
    }
    if (state === 'active') {
      return tint ? colors.text[theme].emphasis : colors.white
    }
    if (state === 'hover') return colors.text[theme].primary
    return colors.text[theme].secondary
  }

  // Label styles
  const label: TextStyle = {
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.fontSize,
    // Medium for every row, so the active one does not reflow.
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.sm,
    color: getTextColor(),
  }

  // Label with support text styles
  const labelWithSupport: TextStyle = {
    fontWeight: typography.bodyMedium.fontWeight as TextStyle['fontWeight'],
  }

  // Supporting text styles
  const supportingText: TextStyle = {
    fontFamily: typography.body.fontFamily,
    fontSize: typography.small.fontSize,
    fontWeight: typography.body.fontWeight as TextStyle['fontWeight'],
    lineHeight: typography.small.lineHeight,
    color:
      state === 'active' && !tint ? colors.white : colors.text[theme].tertiary,
  }

  // Trailing styles
  const trailing: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  }

  // Badge styles
  const badge: ViewStyle = {
    height: 18,
    paddingHorizontal: spacing[6],
    borderRadius: borderRadius.max,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.error[500],
  }

  // Badge text styles
  const badgeText: TextStyle = {
    fontFamily: typography.caption.fontFamily,
    fontSize: typography.caption.fontSize,
    fontWeight: typography.bodyMedium.fontWeight as TextStyle['fontWeight'],
    color: colors.white,
    lineHeight: 18,
    fontVariant: ['tabular-nums'],
  }

  // Count text styles
  const countText: TextStyle = {
    fontFamily: typography.body.fontFamily,
    fontSize: typography.small.fontSize,
    fontWeight: typography.body.fontWeight as TextStyle['fontWeight'],
    lineHeight: typography.small.lineHeight,
    fontVariant: ['tabular-nums'],
    color:
      state === 'active'
        ? tint
          ? colors.text[theme].emphasis
          : colors.white
        : colors.text[theme].tertiary,
  }

  // CTA button styles
  const ctaButton: ViewStyle = {
    paddingHorizontal: spacing[8],
    paddingVertical: spacing[4],
    borderRadius: borderRadius.s,
    backgroundColor: theme === 'dark' ? colors.primary[500] : colors.primary[600],
  }

  // CTA button text styles
  const ctaButtonText: TextStyle = {
    fontFamily: typography.bodyMedium.fontFamily,
    fontSize: typography.small.fontSize,
    fontWeight: typography.bodyMedium.fontWeight as TextStyle['fontWeight'],
    color: colors.white,
  }

  // Submenu styles
  const submenu: ViewStyle = {
    marginLeft: spacing[16],
    paddingLeft: spacing[2],
    borderLeftWidth: 1,
    borderLeftColor: colors.border[theme].default,
    marginHorizontal: spacing[8],
    gap: spacing[2],
  }

  return {
    item,
    headingContainer,
    headingText,
    dividerContainer,
    textContainer,
    label,
    labelWithSupport,
    supportingText,
    trailing,
    badge,
    badgeText,
    countText,
    ctaButton,
    ctaButtonText,
    submenu,
  }
}

/**
 * Get icon color based on state and theme
 */
export function getIconColor(
  state: SidebarItemState,
  theme: ResolvedThemeMode,
  activeTone: 'tint' | 'solid' = 'solid',
  { colors }: Theme = defaultTheme
): string {
  if (state === 'disabled') {
    return colors.text[theme].disabled
  }
  if (state === 'active') {
    return activeTone === 'tint' ? colors.icon[theme].selected : colors.white
  }
  if (state === 'hover') return colors.icon[theme].default
  return colors.icon[theme].muted
}
