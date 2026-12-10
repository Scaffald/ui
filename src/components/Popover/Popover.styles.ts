/**
 * Popover component styles
 * Style factory functions for Popover and sub-components
 */

import type { ViewStyle, } from 'react-native'
import { borderWidth } from '../../tokens/borders'
import { defaultTheme, type Theme } from '../../theme/createTheme'
import { getSurfaceDivider, getSurfaceStyle } from '../Card/surface'
import { spacing } from '../../tokens/spacing'
import type { ResolvedThemeMode } from '../../tokens/colors'

export interface PopoverStyleConfig {
  container: ViewStyle
  content: ViewStyle
}

export interface PopoverHeaderStyleConfig {
  header: ViewStyle
  headerContent: ViewStyle
}

export interface PopoverContentStyleConfig {
  content: ViewStyle
}

export interface PopoverFooterStyleConfig {
  footer: ViewStyle
}

/**
 * Get popover container and content styles
 */
export function getPopoverStyles(
  theme: ResolvedThemeMode,
  maxWidth: number,
  width?: number | 'auto' | 'trigger',
  triggerWidth?: number,
  variant: 'default' | 'glass' = 'default',
  tokens: Theme = defaultTheme
): PopoverStyleConfig {
  const { borderRadius } = tokens

  let popoverWidth: number | 'auto' | undefined
  if (width === 'trigger' && triggerWidth) {
    popoverWidth = triggerWidth
  } else if (typeof width === 'number') {
    popoverWidth = width
  } else {
    popoverWidth = undefined
  }

  // `glass` used to be a 20px-radius blurred bubble. There is one floating
  // surface now (the prototype's), so the variant is kept for callers and
  // renders the same panel.
  void variant

  // The overlay level of the shared surface language: card fill, hairline,
  // 7px corners, the large shadow.
  return {
    container: {
      position: 'absolute',
      width: popoverWidth,
      maxWidth,
      ...getSurfaceStyle(theme, 'overlay', tokens),
    },
    content: {
      overflow: 'hidden',
      borderRadius: borderRadius.l - 1,
    },
  }
}

/**
 * Get popover header styles
 */
export function getPopoverHeaderStyles(
  theme: ResolvedThemeMode,
  tokens: Theme = defaultTheme
): PopoverHeaderStyleConfig {
  return {
    header: {
      paddingHorizontal: spacing[12],
      paddingVertical: spacing[8],
      borderBottomWidth: borderWidth.thin,
      borderBottomColor: getSurfaceDivider(theme, tokens),
    },
    headerContent: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
  }
}

/**
 * Get popover content styles
 */
export function getPopoverContentStyles(): PopoverContentStyleConfig {
  return {
    content: {
      padding: spacing[12],
    },
  }
}

/**
 * Get popover footer styles
 */
export function getPopoverFooterStyles(
  theme: ResolvedThemeMode,
  align: 'left' | 'center' | 'right' | 'space-between',
  tokens: Theme = defaultTheme
): PopoverFooterStyleConfig {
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
      gap: spacing[8],
      paddingHorizontal: spacing[12],
      paddingVertical: spacing[8],
      borderTopWidth: borderWidth.thin,
      borderTopColor: getSurfaceDivider(theme, tokens),
    },
  }
}
