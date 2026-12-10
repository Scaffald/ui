/**
 * Status tones — the one calm status palette for data display.
 *
 * Every status surface in the data lane (StatusIndicator, NotificationTag,
 * DeltaBadge, the table's status cells) used to reach for its own ramp step,
 * usually the light one: a `warning[50]` wash with `text.dark.secondary` on it
 * in dark mode is a near-white box with near-white text (Scaffald/SaaS#1137).
 * This resolves a tone against the theme once.
 *
 * Rules:
 * - A soft surface is the ramp's 50 step in light and its 900 step in dark,
 *   with the ramp's 700 / 300 step as the text on it (≥ 4.5:1 both ways).
 * - A solid surface is the ramp's 600/700 step with white on it, in either theme.
 * - `accent` is teal (interactive), `attention` is amber (priority); see
 *   #983. `warning` and `attention` share the one amber ramp.
 * - `neutral` reads the theme's own grey ground, never a fixed grey step.
 */

import { defaultTheme, type Theme } from '../../theme/createTheme'
import type { ResolvedThemeMode } from '../../tokens/colors'

export type StatusTone =
  | 'neutral'
  | 'accent'
  | 'info'
  | 'success'
  | 'warning'
  | 'attention'
  | 'error'

export interface StatusToneColors {
  /** Icon / dot / glyph on the page ground */
  icon: string
  /** Text in the tone, on the page ground */
  fg: string
  /** Soft wash behind a chip or tag */
  softBg: string
  /** Text on the soft wash */
  softFg: string
  /** Hairline for an outlined chip */
  border: string
  /** Solid fill */
  solidBg: string
  /** Text and icon on the solid fill */
  solidFg: string
}

type Ramp = Record<50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900, string>

function rampTone(
  ramp: Ramp,
  theme: ResolvedThemeMode,
  solid: string,
  { colors }: Theme = defaultTheme
): StatusToneColors {
  if (theme === 'dark') {
    return {
      icon: ramp[300],
      fg: ramp[300],
      softBg: ramp[900],
      softFg: ramp[200],
      border: ramp[700],
      solidBg: solid,
      solidFg: colors.white,
    }
  }
  return {
    icon: ramp[500],
    fg: ramp[700],
    softBg: ramp[50],
    softFg: ramp[700],
    border: ramp[200],
    solidBg: solid,
    solidFg: colors.white,
  }
}

export function getStatusTone(
  tone: StatusTone,
  theme: ResolvedThemeMode,
  tokens: Theme = defaultTheme
): StatusToneColors {
  const { colors } = tokens
  switch (tone) {
    case 'accent': {
      const t = rampTone(colors.primary as unknown as Ramp, theme, colors.primary[600], tokens)
      // primary[900] is near-black; the theme's own selected wash reads as teal.
      return theme === 'dark'
        ? { ...t, softBg: colors.bg.dark.selected, softFg: colors.primary[200], border: colors.primary[700] }
        : t
    }
    case 'info':
      return rampTone(colors.info as unknown as Ramp, theme, colors.info[600], tokens)
    case 'success':
      return rampTone(colors.success as unknown as Ramp, theme, colors.success[600], tokens)
    case 'warning':
    case 'attention': {
      const t = rampTone(colors.warning as unknown as Ramp, theme, colors.warning[700], tokens)
      // Amber text is warning[700] in light and warning[400] in dark (.radium).
      return theme === 'dark'
        ? { ...t, icon: colors.warning[400], fg: colors.text.dark.attention, softFg: colors.warning[300] }
        : { ...t, icon: colors.warning[600], fg: colors.text.light.attention, softBg: colors.warning[50] }
    }
    case 'error':
      return rampTone(colors.error as unknown as Ramp, theme, colors.error[600], tokens)
    default:
      return {
        icon: colors.icon[theme].muted,
        fg: colors.text[theme].secondary,
        softBg: colors.bg[theme].muted,
        softFg: colors.text[theme].secondary,
        // border.dark.default is a 3.4:1 control edge; a chip wants the quieter step.
        border: theme === 'dark' ? colors.border.dark.muted : colors.border.light.default,
        solidBg: theme === 'dark' ? colors.gray[600] : colors.gray[700],
        solidFg: colors.white,
      }
  }
}
