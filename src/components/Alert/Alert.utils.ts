/**
 * Alert component utility functions
 * Colour resolution for the inline alert, drawn from the shared status tones
 * (tone.ts) so Alert and Toast speak one palette in both themes.
 */

import { colors } from '../../tokens/colors'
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
export const getAlertColors = (type: AlertType, theme: ResolvedThemeMode = 'light'): AlertColors => {
  const tone = getStatusTone(theme, type)
  return {
    icon: tone.accent,
    border: tone.accent,
    bgLight: tone.surface,
    bgFilled: tone.solid,
  }
}

/** The full tone for an alert type. */
export const getAlertTone = (type: AlertType, theme: ResolvedThemeMode): StatusToneColors =>
  getStatusTone(theme, type)

/**
 * Get background color based on variant and type
 */
export const getBackgroundColor = (
  variant: AlertVariant,
  type: AlertType,
  theme: ResolvedThemeMode
): string => {
  const tone = getStatusTone(theme, type)
  switch (variant) {
    case 'light':
      return tone.surface
    case 'filled':
      return tone.solid
    default:
      return getSurfaceFill(theme)
  }
}

/** The hairline around the alert: the tone's edge on a tinted alert, the card hairline otherwise. */
export const getBorderColor = (
  variant: AlertVariant,
  type: AlertType,
  theme: ResolvedThemeMode
): string => {
  if (variant === 'filled') return getStatusTone(theme, type).solid
  if (variant === 'light') return getStatusTone(theme, type).border
  return getSurfaceHairline(theme)
}

/**
 * Get text color based on variant and theme
 */
export const getTextColor = (
  variant: AlertVariant,
  theme: ResolvedThemeMode,
  type: 'title' | 'description'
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
  theme: ResolvedThemeMode = 'light'
): string => {
  if (variant === 'filled') {
    return colors.white
  }
  return getStatusTone(theme, type).accent
}

/**
 * Get close icon color based on variant and theme
 */
export const getCloseIconColor = (variant: AlertVariant, theme: ResolvedThemeMode): string => {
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
  theme: ResolvedThemeMode
): string => {
  if (variant === 'filled') {
    return colors.white
  }
  return getStatusTone(theme, type).text
}
