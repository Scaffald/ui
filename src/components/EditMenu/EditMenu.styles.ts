/**
 * EditMenu styles
 * iOS 26 floating glassmorphic edit menu from Figma
 */

import type { ViewStyle, TextStyle } from 'react-native'
import { Platform } from 'react-native'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { defaultTheme, type Theme } from '../../theme/createTheme'
import { getSurfaceHairline } from '../Card/surface'

export function getEditMenuStyles(
  theme: ResolvedThemeMode,
  controlScale = 1,
  tokens: Theme = defaultTheme
) {
  const { colors, borderRadius, shadows } = tokens
  const container: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    height: Math.round(44 * controlScale),
    borderRadius: borderRadius.pill,
    paddingLeft: 20,
    paddingRight: 4,
    ...shadows.iosSheet,
    // Glass background
    // Glass background: translucent where the blur reads through it (web),
    // near-opaque where it cannot. A hairline edges it in dark.
    backgroundColor: Platform.OS === 'web' ? colors.bg[theme].glassRegular : colors.bg[theme].glassThick,
    ...(theme === 'dark' ? { borderWidth: 1, borderColor: getSurfaceHairline(theme, tokens) } : null),
  }

  // Apply backdrop-filter on web
  if (Platform.OS === 'web') {
    ;(container as Record<string, unknown>).backdropFilter = 'blur(50px)'
    ;(container as Record<string, unknown>).WebkitBackdropFilter = 'blur(50px)'
  }

  const actionsRow: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  }

  const actionItem: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 16,
  }

  const actionLabel: TextStyle = {
    fontSize: 15,
    fontWeight: '400',
    letterSpacing: -0.6,
    color: colors.labelsVibrant[theme].primary,
  }

  const destructiveLabel: TextStyle = {
    ...actionLabel,
    color: colors.accents[theme].red,
  }

  const disabledLabel: TextStyle = {
    ...actionLabel,
    opacity: 0.4,
  }

  const separator: ViewStyle = {
    width: 1,
    height: 18,
    backgroundColor: colors.fillsVibrant[theme].primary,
    marginRight: 16,
  }

  const moreButton: ViewStyle = {
    width: 36,
    height: 36,
    borderRadius: borderRadius.pill,
    backgroundColor: colors.fillsVibrant[theme].tertiary,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  }

  const moreButtonPressed: ViewStyle = {
    opacity: 0.7,
  }

  const moreIcon: TextStyle = {
    fontSize: 15,
    fontWeight: '590' as TextStyle['fontWeight'],
    color: colors.labelsVibrant[theme].primary,
  }

  return {
    container,
    actionsRow,
    actionItem,
    actionLabel,
    destructiveLabel,
    disabledLabel,
    separator,
    moreButton,
    moreButtonPressed,
    moreIcon,
  }
}
