/**
 * The one restrained chart palette (kit side of Scaffald/SaaS#1119).
 *
 * Charts and metric sparklines used to pick from the full Tailwind-style
 * families — blue, green, yellow, orange, purple, pink, indigo — so a row of
 * KPI tiles came out as a rainbow. Data display now speaks the kit's own
 * semantic hues, desaturated to the same visual weight and led by teal:
 *
 *   1 teal (the accent — a single series is always this)
 *   2 slate (info)   3 amber (warning)   4 moss (success)
 *   5 terracotta (error)   6 warm grey
 *
 * Steps are chosen per theme so every series clears 3:1 against its ground
 * (WCAG 1.4.11 for graphical objects): the 400/500 steps on light, the
 * 300/400 steps on dark, where the darker steps sink into the warm black.
 */

import type { ResolvedThemeMode } from '../../tokens/colors'
import { defaultTheme, type Theme } from '../../theme/createTheme'

/** The series steps for a theme's ramps (the kit's own when none is given). */
function seriesFor({ colors }: Theme): Record<ResolvedThemeMode, readonly string[]> {
  return {
    light: [
      colors.primary[500],
      colors.info[400],
      colors.warning[500],
      colors.success[400],
      colors.error[400],
      colors.gray[400],
    ],
    dark: [
      colors.primary[300],
      colors.info[300],
      colors.warning[400],
      colors.success[300],
      colors.error[300],
      colors.gray[400],
    ],
  }
}

/** Categorical series colours, cycling, for `count` series. */
export function chartSeriesColors(
  theme: ResolvedThemeMode,
  count: number,
  tokens: Theme = defaultTheme
): string[] {
  const ramp = seriesFor(tokens)[theme]
  return Array.from({ length: count }, (_, i) => ramp[i % ramp.length])
}

/** Steps of teal for a single-hue (`primary`) scheme, strongest first. */
export function chartAccentRamp(
  theme: ResolvedThemeMode,
  count: number,
  { colors }: Theme = defaultTheme
): string[] {
  const ramp =
    theme === 'dark'
      ? [colors.primary[300], colors.primary[400], colors.primary[200], colors.primary[500], colors.primary[100]]
      : [colors.primary[600], colors.primary[400], colors.primary[300], colors.primary[200], colors.primary[700]]
  return Array.from({ length: count }, (_, i) => ramp[i % ramp.length])
}

/** The single-series colour: teal, the step that carries on the ground. */
export function chartAccent(theme: ResolvedThemeMode, { colors }: Theme = defaultTheme): string {
  return theme === 'dark' ? colors.primary[300] : colors.primary[500]
}

/** Ring / bar track behind a value. */
export function chartTrack(theme: ResolvedThemeMode, { colors }: Theme = defaultTheme): string {
  return colors.bg[theme].muted
}

/** Gridlines: present, never louder than the data. */
export function chartGrid(theme: ResolvedThemeMode, { colors }: Theme = defaultTheme): string {
  return theme === 'dark' ? colors.border.dark.subtle : colors.border.light.default
}

/** Axis labels and tick text. */
export function chartAxisText(theme: ResolvedThemeMode, { colors }: Theme = defaultTheme): string {
  return colors.text[theme].tertiary
}

/** Trend colours for sparklines and deltas: moss up, terracotta down, grey flat. */
export function chartTrendColor(
  theme: ResolvedThemeMode,
  trend: 'up' | 'down' | 'stable',
  { colors }: Theme = defaultTheme
): string {
  if (trend === 'up') return colors.fg[theme].success
  if (trend === 'down') return colors.fg[theme].error
  return colors.fg[theme].muted
}
