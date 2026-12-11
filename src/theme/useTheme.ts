/**
 * useTheme hook
 * Returns the full theme object with theme-scoped semantic colors for overrides.
 *
 * @example
 * ```tsx
 * const { theme, colors, spacing } = useTheme()
 *
 * <View style={{ backgroundColor: colors.bg.default }}>
 *   <Text style={{ color: colors.text.primary, marginBottom: spacing[4] }}>
 *     Themed content
 *   </Text>
 * </View>
 * ```
 */

import { useMemo } from 'react'
import { spacing, namedSpacing } from '../tokens/spacing'
import { borders } from '../tokens/borders'
import type { Theme } from './createTheme'
import { glassVibrantColors, type GlassMaterial } from '../tokens/glass'
import { useThemeContext } from './ThemeProvider'
import type { ResolvedThemeMode } from '../tokens/colors'
import {
  getGlassMaterialStyles,
  type GlassMaterialStyleResult,
} from '../utils/glassStyles'

export type ThemeColors = {
  text: Theme['colors']['text'][ResolvedThemeMode]
  bg: Theme['colors']['bg'][ResolvedThemeMode]
  border: Theme['colors']['border'][ResolvedThemeMode]
  fg: Theme['colors']['fg'][ResolvedThemeMode]
  icon: Theme['colors']['icon'][ResolvedThemeMode]
}

export interface ThemeObject {
  theme: ResolvedThemeMode
  colors: ThemeColors
  spacing: typeof spacing
  namedSpacing: typeof namedSpacing
  typography: Theme['typography']
  borderRadius: Theme['borderRadius']
  /** The corner steps themselves: sm, md, lg, full */
  radiusScale: Theme['radiusScale']
  /** Named type sizes and their line heights, on the theme's scale */
  fontSize: Theme['fontSize']
  lineHeight: Theme['lineHeight']
  borders: typeof borders
  shadows: Theme['shadows']
  boxShadows: Theme['boxShadows']
  /** Elevation for the current theme — a hairline + deeper shadow in dark */
  elevation: Theme['themedBoxShadows'][ResolvedThemeMode]
  /** Keyboard focus ring for the current theme (colour, gap, boxShadow, outline) */
  focusRing: Theme['focusRing'][ResolvedThemeMode]
  /** The brand's typefaces by role, and `font(role, weight)` for text set by hand */
  fontFamily: Theme['fontFamily']
  font: Theme['font']
  /** Vibrant text/fill colors for glass surfaces (current theme) */
  vibrantText: (typeof glassVibrantColors)[ResolvedThemeMode]
  /** Get glass material styles for current theme */
  glassMaterial: (material: GlassMaterial) => GlassMaterialStyleResult
}

export function useTheme(): ThemeObject {
  const { theme, tokens } = useThemeContext()

  return useMemo(
    () => ({
      theme,
      colors: {
        text: tokens.colors.text[theme],
        bg: tokens.colors.bg[theme],
        border: tokens.colors.border[theme],
        fg: tokens.colors.fg[theme],
        icon: tokens.colors.icon[theme],
      },
      spacing,
      namedSpacing,
      typography: tokens.typography,
      borderRadius: tokens.borderRadius,
      radiusScale: tokens.radiusScale,
      fontSize: tokens.fontSize,
      lineHeight: tokens.lineHeight,
      borders,
      shadows: tokens.shadows,
      boxShadows: tokens.boxShadows,
      elevation: tokens.themedBoxShadows[theme],
      focusRing: tokens.focusRing[theme],
      fontFamily: tokens.fontFamily,
      font: tokens.font,
      vibrantText: glassVibrantColors[theme],
      glassMaterial: (material: GlassMaterial) =>
        getGlassMaterialStyles(material, theme, tokens),
    }),
    [theme, tokens]
  )
}
