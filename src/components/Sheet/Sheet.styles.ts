/**
 * Sheet component styles
 * Style factory functions for Sheet and sub-components
 */

import { StyleSheet } from 'react-native'
import type { ViewStyle, TextStyle } from 'react-native'
import { borderWidth } from '../../tokens/borders'
import { defaultTheme, type Theme } from '../../theme/createTheme'
import { getScrimColor, getSurfaceDivider, getSurfaceStyle } from '../Card/surface'
import { spacing } from '../../tokens/spacing'
import type { ResolvedThemeMode } from '../../tokens/colors'

export interface SheetStyleConfig {
  overlay: ViewStyle
  backdrop: ViewStyle
  container: ViewStyle
  handleContainer: ViewStyle
  handle: ViewStyle
}

export interface SheetHeaderStyleConfig {
  header: ViewStyle
  headerContent: ViewStyle
  titleContainer: ViewStyle
  // iOS 26 nav bar styles
  navBar: ViewStyle
  navBarLeading: ViewStyle
  navBarCenter: ViewStyle
  navBarTrailing: ViewStyle
  navBarCircleButton: ViewStyle
  navBarCloseIcon: TextStyle
  navBarActionIcon: TextStyle
  navBarTitle: TextStyle
}

export interface SheetContentStyleConfig {
  content: ViewStyle
  contentScroll: ViewStyle
  contentContainer: ViewStyle
}

export interface SheetFooterStyleConfig {
  footer: ViewStyle
}

/**
 * Get sheet container and overlay styles
 */
export function getSheetStyles(
  theme: ResolvedThemeMode,
  sheetHeight: number,
  isAutoHeight: boolean,
  tokens: Theme = defaultTheme
): SheetStyleConfig {
  const { colors, borderRadius } = tokens
  return {
    overlay: {
      flex: 1,
      justifyContent: 'flex-end',
    },
    backdrop: {
      ...StyleSheet.absoluteFill,
      // The one scrim every dialog, sheet and alert shares.
      backgroundColor: getScrimColor(theme, tokens),
    },
    container: {
      height: isAutoHeight ? undefined : sheetHeight,
      maxHeight: isAutoHeight ? sheetHeight : undefined,
      // With the keyboard up the overlay is shorter than the sheet can be:
      // the sheet gives up height rather than run off the top of the screen.
      flexShrink: 1,
      // The modal level of the shared surface language, rounded on the edge
      // that faces the content only.
      ...getSurfaceStyle(theme, 'modal', tokens),
      borderRadius: 0,
      borderTopLeftRadius: borderRadius.l,
      borderTopRightRadius: borderRadius.l,
      borderBottomWidth: 0,
      overflow: 'hidden',
    },
    handleContainer: {
      alignItems: 'center',
      paddingTop: spacing[8],
      paddingBottom: spacing[4],
    },
    handle: {
      width: 36,
      height: 4,
      borderRadius: borderRadius.max,
      backgroundColor: colors.border[theme].muted,
    },
  }
}

/**
 * Get sheet header styles
 */
export function getSheetHeaderStyles(
  theme: ResolvedThemeMode,
  tokens: Theme = defaultTheme
): SheetHeaderStyleConfig {
  const { colors, borderRadius } = tokens
  return {
    header: {
      paddingHorizontal: spacing[16],
      paddingVertical: spacing[12],
      borderBottomWidth: borderWidth.thin,
      borderBottomColor: getSurfaceDivider(theme, tokens),
    },
    headerContent: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    titleContainer: {
      flex: 1,
      gap: spacing[4],
    },
    // iOS 26 nav bar layout
    navBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: 44,
    },
    navBarLeading: {
      width: 44,
      alignItems: 'flex-start',
      justifyContent: 'center',
    },
    navBarCenter: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    navBarTrailing: {
      width: 44,
      alignItems: 'flex-end',
      justifyContent: 'center',
    },
    navBarCircleButton: {
      width: 30,
      height: 30,
      borderRadius: borderRadius.max,
      alignItems: 'center',
      justifyContent: 'center',
    },
    navBarCloseIcon: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.labels[theme].primary,
    },
    navBarActionIcon: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.white,
    },
    navBarTitle: {
      fontSize: 17,
      fontWeight: '600',
      color: colors.labels[theme].primary,
    },
  }
}

/**
 * Get sheet content styles
 *
 * `bottomInset` is the bottom safe-area inset (the home indicator). It is
 * added under the content so the last row is not drawn beneath it; pass 0
 * when a footer sits below the content and takes the inset instead.
 */
export function getSheetContentStyles(
  _theme: ResolvedThemeMode,
  bottomInset = 0,
  autoHeight = false
): SheetContentStyleConfig {
  // In a sheet of fixed height the content fills what the header and footer
  // leave. In an auto-height sheet there is no height to fill: `flex: 1` has a
  // zero basis, so on native the content collapsed to nothing and the sheet
  // showed its header alone. There it takes its own height and may shrink.
  const fill: ViewStyle = autoHeight
    ? { flexGrow: 0, flexShrink: 1, flexBasis: 'auto' }
    : { flex: 1 }
  return {
    content: {
      ...fill,
      padding: spacing[16],
      paddingBottom: spacing[16] + bottomInset,
    },
    contentScroll: fill,
    contentContainer: {
      padding: spacing[16],
      paddingBottom: spacing[16] + bottomInset,
    },
  }
}

/**
 * Get sheet footer styles
 *
 * `bottomInset` is the bottom safe-area inset: the footer's actions sit above
 * the home indicator, not under it.
 */
export function getSheetFooterStyles(
  theme: ResolvedThemeMode,
  align: 'left' | 'center' | 'right' | 'space-between',
  bottomInset = 0,
  tokens: Theme = defaultTheme
): SheetFooterStyleConfig {
  const alignMap = {
    left: 'flex-start',
    center: 'center',
    right: 'flex-end',
    'space-between': 'space-between',
  } as const

  return {
    footer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: alignMap[align],
      gap: spacing[12],
      paddingHorizontal: spacing[16],
      paddingTop: spacing[12],
      paddingBottom: spacing[12] + bottomInset,
      borderTopWidth: borderWidth.thin,
      borderTopColor: getSurfaceDivider(theme, tokens),
    },
  }
}
