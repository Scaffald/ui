/**
 * Status tones — the one palette Alert and Toast draw their info / success /
 * warning / error (and Alert's `ai`) variants from (Scaffald/SaaS#1483).
 *
 * Each tone resolves per theme to:
 * - `surface` / `border`: the tinted wash and its edge, for the `light`
 *   (subtle) look. The 50/200 steps in light; in dark the 900/700 steps, so the
 *   theme-aware text on top stays light and legible.
 * - `accent`: the icon and the leading rule. The 600 step in light (warning
 *   700, since amber 600 is a border colour, not a foreground), the 300 step in
 *   dark (warning 400), matching `fg[theme].*`.
 * - `text`: tone-coloured text such as an action label: 700 in light, 300 in
 *   dark (warning 400), at least 4.5:1 on the surface either way.
 * - `solid` / `onSolid`: the filled look, a 600 (warning 700) fill with white.
 *
 * Info is the info slate, not the teal: teal is the interactive accent and an
 * informational banner is not interactive (#983).
 */

import type { ResolvedThemeMode } from '../../tokens/colors'
import { defaultTheme, type Theme } from '../../theme/createTheme'

export type StatusTone = 'info' | 'success' | 'warning' | 'error' | 'ai' | 'neutral'

export interface StatusToneColors {
  surface: string
  border: string
  accent: string
  text: string
  solid: string
  onSolid: string
}

type Ramp = Record<50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900, string>

function fromRamp(
  theme: ResolvedThemeMode,
  ramp: Ramp,
  amber = false,
  { colors }: Theme = defaultTheme
): StatusToneColors {
  if (theme === 'dark') {
    return {
      surface: ramp[900],
      border: ramp[700],
      accent: amber ? ramp[400] : ramp[300],
      text: amber ? ramp[400] : ramp[300],
      solid: amber ? ramp[700] : ramp[600],
      onSolid: colors.white,
    }
  }
  return {
    surface: ramp[50],
    border: ramp[200],
    accent: amber ? ramp[700] : ramp[600],
    text: ramp[700],
    solid: amber ? ramp[700] : ramp[600],
    onSolid: colors.white,
  }
}

export function getStatusTone(
  theme: ResolvedThemeMode,
  tone: StatusTone,
  tokens: Theme = defaultTheme
): StatusToneColors {
  const { colors } = tokens
  switch (tone) {
    case 'success':
      return fromRamp(theme, colors.success as Ramp, false, tokens)
    case 'warning':
      return fromRamp(theme, colors.warning as Ramp, true, tokens)
    case 'error':
      return fromRamp(theme, colors.error as Ramp, false, tokens)
    case 'ai': {
      const purple = colors.purple as Ramp
      // Purple's 900 is a saturated violet, not a dark wash, so the dark AI
      // surface is the neutral card fill with a violet edge.
      return theme === 'dark'
        ? {
            surface: colors.bg.dark.muted,
            border: purple[800],
            accent: purple[300],
            text: purple[300],
            solid: purple[700],
            onSolid: colors.white,
          }
        : fromRamp(theme, purple, false, tokens)
    }
    case 'neutral':
      return {
        surface: colors.bg[theme].subtle,
        border: colors.border[theme].default,
        accent: colors.icon[theme].muted,
        text: colors.text[theme].secondary,
        solid: theme === 'dark' ? colors.gray[100] : colors.gray[900],
        onSolid: theme === 'dark' ? colors.gray[900] : colors.white,
      }
    default:
      return fromRamp(theme, colors.info as Ramp, false, tokens)
  }
}
