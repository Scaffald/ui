/**
 * NotificationListItem component styles
 * All styles mapped from Figma Forsured Design System
 */

import type { ViewStyle, TextStyle } from 'react-native'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { fontWeight } from '../../tokens/typography'
import { defaultTheme, type Theme } from '../../theme/createTheme'
import { ruleColor } from '../List/dataInteraction'
import type { NotificationListItemVariant, NotificationState } from './NotificationListItem.types'

/**
 * Get container styles based on state
 */
export function getContainerStyles(
  state: NotificationState,
  disabled: boolean,
  theme: ResolvedThemeMode = 'light',
  tokens: Theme = defaultTheme
): ViewStyle {
  const { colors } = tokens
  // A ruled row on the ground, sized to its content. It was a padded tile
  // with a fixed 114/134px minimum and a solid teal wash when unread — a
  // stack of slabs. Unread is now a teal dot and primary ink (see the item).
  const baseContainer: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: spacing[12],
    paddingHorizontal: spacing[12],
    gap: spacing[12],
    borderBottomWidth: 1,
    borderBottomColor: ruleColor(theme, tokens),
  }

  if (disabled) {
    return {
      ...baseContainer,
      opacity: 0.5,
    }
  }

  const backgroundColor = state === 'hover' ? colors.bg[theme].subtle : 'transparent'

  return {
    ...baseContainer,
    backgroundColor,
  }
}

/**
 * Get avatar container styles
 */
export function getAvatarContainerStyles(): ViewStyle {
  return {
    width: 36,
    height: 36,
    borderRadius: 18,
    position: 'relative',
  }
}

/**
 * Get avatar indicator styles
 */
export function getAvatarIndicatorStyles(
  indicatorColor: string,
  theme: ResolvedThemeMode = 'light',
  { colors }: Theme = defaultTheme
): ViewStyle {
  return {
    position: 'absolute',
    bottom: -1,
    right: -1,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    // The ring is cut from the ground the row sits on, in either theme.
    borderColor: colors.bg[theme].default,
    backgroundColor: indicatorColor,
  }
}

/**
 * Get content container styles
 */
export function getContentContainerStyles(_variant: NotificationListItemVariant): ViewStyle {
  return {
    flex: 1,
    flexDirection: 'column',
    gap: spacing[12],
    minWidth: 0, // Allows flex shrinking
  }
}

/**
 * Get text container styles
 */
export function getTextContainerStyles(): ViewStyle {
  return {
    flexDirection: 'column',
    gap: spacing[2],
  }
}

/**
 * Get content text styles
 */
export function getContentTextStyles(
  state: NotificationState,
  theme: ResolvedThemeMode = 'light',
  tokens: Theme = defaultTheme
): TextStyle {
  const { colors, typography, lineHeight } = tokens
  return {
    ...(typography.paragraphSRegular as TextStyle),
    color: state === 'new' ? colors.text[theme].primary : colors.text[theme].secondary,
    // The face for the weight, so a brand with one face per weight is not emboldened twice.
    ...tokens.font('body', state === 'new' ? fontWeight.medium : fontWeight.regular),
    lineHeight: lineHeight.sm,
  }
}

/**
 * Get timestamp text styles
 */
export function getTimestampTextStyles(
  theme: ResolvedThemeMode = 'light',
  { colors, typography, lineHeight }: Theme = defaultTheme
): TextStyle {
  return {
    ...(typography.captionRegular as TextStyle),
    color: colors.text[theme].tertiary,
    lineHeight: lineHeight.xs,
    fontVariant: ['lining-nums', 'tabular-nums'],
  }
}

/**
 * Get actions container styles
 */
export function getActionsContainerStyles(): ViewStyle {
  return {
    flexDirection: 'row',
    gap: spacing[8],
    alignItems: 'center',
  }
}

/**
 * Get action button styles (for CTA variant)
 */
export function getActionButtonStyles(
  variant: 'primary' | 'secondary',
  theme: ResolvedThemeMode = 'light',
  { colors, borderRadius }: Theme = defaultTheme
): ViewStyle {
  const baseStyles: ViewStyle = {
    paddingHorizontal: spacing[12],
    paddingVertical: spacing[4],
    borderRadius: borderRadius.l,
    minHeight: 28,
    alignItems: 'center',
    justifyContent: 'center',
  }

  if (variant === 'primary') {
    return {
      ...baseStyles,
      // The kit's accent fill: primary[600] on light, primary[500] on dark.
      backgroundColor: theme === 'dark' ? colors.primary[500] : colors.primary[600],
    }
  }

  return {
    ...baseStyles,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: theme === 'dark' ? colors.border.dark.muted : colors.border.light.default,
  }
}

/**
 * Get action button text styles
 */
export function getActionButtonTextStyles(
  variant: 'primary' | 'secondary',
  theme: ResolvedThemeMode = 'light',
  { colors, typography }: Theme = defaultTheme
): TextStyle {
  return {
    ...(typography.paragraphSMedium as TextStyle),
    color: variant === 'primary' ? colors.white : colors.text[theme].secondary,
  }
}

/**
 * Get link text styles
 */
export function getLinkTextStyles(
  _state: NotificationState,
  theme: ResolvedThemeMode = 'light',
  { colors, typography }: Theme = defaultTheme
): TextStyle {
  return {
    ...(typography.paragraphSMedium as TextStyle),
    // Links are teal, the interactive accent, read or unread.
    color: colors.text[theme].emphasis,
    textDecorationLine: 'underline',
  }
}

/**
 * Get links container styles
 */
export function getLinksContainerStyles(): ViewStyle {
  return {
    flexDirection: 'row',
    gap: spacing[8],
    alignItems: 'center',
  }
}