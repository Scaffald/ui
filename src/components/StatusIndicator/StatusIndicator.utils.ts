/**
 * StatusIndicator utility functions
 * Color configuration and style helpers
 */

import type { StatusIndicatorType, StatusIndicatorStyle } from './StatusIndicator.types'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { defaultTheme, type Theme } from '../../theme/createTheme'
import { getStatusTone, type StatusTone } from './statusTone'

interface StatusColors {
  icon: string
  bg: string
  border: string
  text: string
}

/**
 * The tone each status type speaks in. Calm and semantic: in-progress is the
 * informational slate (not the interactive teal, which means "you can act"),
 * and help / undefined are neutral rather than a stray purple.
 */
export const STATUS_TYPE_TONE: Record<StatusIndicatorType, StatusTone> = {
  caution: 'warning',
  success: 'success',
  error: 'error',
  'in-progress': 'info',
  help: 'neutral',
  undefined: 'neutral',
}

/**
 * Get color configuration for each status type, resolved against the theme.
 */
export const getStatusColors = (
  type: StatusIndicatorType,
  variant: StatusIndicatorStyle,
  theme: ResolvedThemeMode,
  tokens: Theme = defaultTheme
): StatusColors => {
  const { colors } = tokens
  const tone = getStatusTone(STATUS_TYPE_TONE[type] ?? 'neutral', theme, tokens)

  switch (variant) {
    case 'light':
      return { icon: tone.icon, bg: tone.softBg, border: 'transparent', text: tone.softFg }
    case 'outline':
      return { icon: tone.icon, bg: 'transparent', border: tone.border, text: colors.text[theme].secondary }
    case 'filled':
      return { icon: tone.solidFg, bg: tone.solidBg, border: 'transparent', text: tone.solidFg }
    default:
      return {
        icon: tone.icon,
        bg: 'transparent',
        border: 'transparent',
        text: colors.text[theme].secondary,
      }
  }
}
