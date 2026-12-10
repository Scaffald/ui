/**
 * SidebarFooter component styles
 */

import type { ViewStyle, TextStyle } from 'react-native'
import { Platform } from 'react-native'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { defaultTheme, type Theme } from '../../theme/createTheme'

export interface SidebarFooterStyleConfig {
  container: ViewStyle
  actionsWrapper: ViewStyle
  actions: ViewStyle
  actionButton: ViewStyle
  actionBadge: ViewStyle
  actionBadgeText: TextStyle
  divider: ViewStyle
  userSection: ViewStyle
  avatarContainer: ViewStyle
  userInfo: ViewStyle
  userName: TextStyle
  userEmail: TextStyle
  iconColor: string
}

export function getSidebarFooterStyles(
  theme: ResolvedThemeMode,
  collapsed: boolean,
  /** From `useThemeTokens()`: the brand's tokens. */
  tokens: Theme = defaultTheme
): SidebarFooterStyleConfig {
  const { colors, borderRadius, fontSize, typography } = tokens
  const isLight = theme === 'light'

  const container: ViewStyle = {
    flexDirection: 'column',
  }

  const actionsWrapper: ViewStyle = {
    flexDirection: collapsed ? 'column' : 'row',
    alignItems: 'center',
    paddingHorizontal: collapsed ? spacing[8] : spacing[16],
    paddingVertical: spacing[12],
    justifyContent: collapsed ? 'center' : 'flex-start',
  }

  const actions: ViewStyle = {
    flexDirection: collapsed ? 'column' : 'row',
    alignItems: 'center',
    justifyContent: collapsed ? 'center' : 'space-between',
    flex: collapsed ? undefined : 1,
    gap: collapsed ? spacing[8] : spacing[4],
  }

  const actionButton: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.m,
    paddingHorizontal: spacing[10],
    paddingVertical: spacing[10],
    minWidth: 40,
    minHeight: 40,
    ...(Platform.OS === 'web' && ({
      transition: 'all 150ms ease-in-out',
      cursor: 'pointer',
      ':hover': {
        backgroundColor: isLight ? colors.bg.light.subtle : colors.bg.dark.subtle,
      },
    } as ViewStyle)),
  }

  const actionBadge: ViewStyle = {
    position: 'absolute',
    top: -4,
    right: -4,
    borderRadius: borderRadius.max,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  }

  const actionBadgeText: TextStyle = {
    fontFamily: typography.caption.fontFamily,
    // 11 is the floor of the type scale; it was 8 in a 12px dot (#1538).
    fontSize: fontSize.xxs,
    fontWeight: typography.bodyMedium.fontWeight as TextStyle['fontWeight'],
    color: colors.white,
    lineHeight: 14,
  }

  const divider: ViewStyle = {
    height: 1,
    backgroundColor: isLight ? colors.border.light.default : colors.border.dark.default,
    marginVertical: spacing[12],
  }

  const userSection: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[6],
    paddingHorizontal: spacing[16],
    paddingBottom: spacing[10],
  }

  const avatarContainer: ViewStyle = {
    width: 40,
    height: 40,
  }

  const userInfo: ViewStyle = {
    flex: 1,
    gap: spacing[2],
  }

  const userName: TextStyle = {
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.fontSize,
    fontWeight: typography.body.fontWeight as TextStyle['fontWeight'],
    lineHeight: typography.body.lineHeight,
    color: isLight ? colors.text.light.primary : colors.text.dark.primary,
  }

  const userEmail: TextStyle = {
    fontFamily: typography.body.fontFamily,
    fontSize: typography.caption.fontSize,
    fontWeight: typography.body.fontWeight as TextStyle['fontWeight'],
    lineHeight: typography.caption.lineHeight,
    color: isLight ? colors.text.light.secondary : colors.text.dark.secondary,
  }

  const iconColor = isLight ? colors.icon.light.default : colors.icon.dark.default

  return {
    container,
    actionsWrapper,
    actions,
    actionButton,
    actionBadge,
    actionBadgeText,
    divider,
    userSection,
    avatarContainer,
    userInfo,
    userName,
    userEmail,
    iconColor,
  }
}
