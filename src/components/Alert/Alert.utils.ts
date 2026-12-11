/**
 * Alert component utility functions
 * Colour resolution for the inline alert, drawn from the shared status tones
 * (tone.ts) so Alert and Toast speak one palette in both themes.
 */

import { defaultTheme, type Theme } from '../../theme/createTheme'
import type { AlertType, AlertVariant } from './Alert.types'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { getStatusTone, type StatusToneColors } from './tone'
import { getSurfaceFill, getSurfaceHairline } from '../Card/surface'

interface AlertColors {
  icon: string
  border: string
  bgLight: string
  bgFilled: string
}

/**
 * Get color configuration for each alert type.
 * `theme` defaults to light for the callers that predate dark mode.
 */
export const getAlertColors = (
  type: AlertType,
  theme: ResolvedThemeMode = 'light',
  tokens: Theme = defaultTheme
): AlertColors => {
  const tone = getStatusTone(theme, type, tokens)
  return {
    icon: tone.accent,
    border: tone.accent,
    bgLight: tone.surface,
    bgFilled: tone.solid,
  }
}

/** The full tone for an alert type. */
export const getAlertTone = (
  type: AlertType,
  theme: ResolvedThemeMode,
  tokens: Theme = defaultTheme
): StatusToneColors => getStatusTone(theme, type, tokens)

/**
 * Get background color based on variant and type
 */
export const getBackgroundColor = (
  variant: AlertVariant,
  type: AlertType,
  theme: ResolvedThemeMode,
  tokens: Theme = defaultTheme
): string => {
  const tone = getStatusTone(theme, type, tokens)
  switch (variant) {
    case 'light':
      return tone.surface
    case 'filled':
      return tone.solid
    default:
      return getSurfaceFill(theme, tokens)
  }
}

/** The hairline around the alert: the tone's edge on a tinted alert, the card hairline otherwise. */
export const getBorderColor = (
  variant: AlertVariant,
  type: AlertType,
  theme: ResolvedThemeMode,
  tokens: Theme = defaultTheme
): string => {
  if (variant === 'filled') return getStatusTone(theme, type, tokens).solid
  if (variant === 'light') return getStatusTone(theme, type, tokens).border
  return getSurfaceHairline(theme, tokens)
}

/**
 * Get text color based on variant and theme
 */
export const getTextColor = (
  variant: AlertVariant,
  theme: ResolvedThemeMode,
  type: 'title' | 'description',
  { colors }: Theme = defaultTheme
): string => {
  if (variant === 'filled') {
    return colors.white
  }
  return type === 'title' ? colors.text[theme].primary : colors.text[theme].secondary
}

/**
 * Get icon color based on variant
 */
export const getIconColor = (
  variant: AlertVariant,
  type: AlertType,
  theme: ResolvedThemeMode = 'light',
  tokens: Theme = defaultTheme
): string => {
  if (variant === 'filled') {
    return tokens.colors.white
  }
  return getStatusTone(theme, type, tokens).accent
}

/**
 * Get close icon color based on variant and theme
 */
export const getCloseIconColor = (
  variant: AlertVariant,
  theme: ResolvedThemeMode,
  { colors }: Theme = defaultTheme
): string => {
  if (variant === 'filled') {
    return colors.white
  }
  return colors.icon[theme].muted
}

/**
 * Get action text color based on variant and type
 */
export const getActionTextColor = (
  variant: AlertVariant,
  type: AlertType,
  theme: ResolvedThemeMode,
  tokens: Theme = defaultTheme
): string => {
  if (variant === 'filled') {
    return tokens.colors.white
  }
  return getStatusTone(theme, type, tokens).text
}
