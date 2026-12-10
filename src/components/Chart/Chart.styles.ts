/**
 * Chart component styles
 * All styles mapped from Figma Forsured Design System
 */

import type { ViewStyle, TextStyle } from 'react-native'
import { chartAxisText, chartGrid } from './chartPalette'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { defaultTheme, type Theme } from '../../theme/createTheme'
import type { ChartStyleConfig } from './Chart.types'

/**
 * Get chart styles based on theme
 */
export function getChartStyles(
  theme: ResolvedThemeMode = 'light',
  /** From `useThemeTokens()`: the brand's colours and typefaces. */
  tokens: Theme = defaultTheme
): ChartStyleConfig {
  const { colors, typography } = tokens

  // Base container styles
  const container: ViewStyle = {
    width: '100%',
    flexDirection: 'column',
    backgroundColor: 'transparent',
    borderRadius: 0,
  }

  // Grid styles
  const grid: ViewStyle = {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderColor: chartGrid(theme, tokens),
  }

  // Axis styles (Note: strokeColor is not a valid ViewStyle property)
  // This is kept for SVG components that use it directly
  const axis: ViewStyle = {
    borderColor: colors.border[theme].default,
    borderWidth: 1,
  }

  // Axis label styles
  const axisLabel: TextStyle = {
    ...(typography.caption as TextStyle),
    color: chartAxisText(theme, tokens),
    letterSpacing: 0,
    fontVariant: ['lining-nums', 'tabular-nums'],
  }

  // Chart area styles
  const chartArea: ViewStyle = {
    flex: 1,
    position: 'relative',
  }

  return {
    container,
    grid,
    axis,
    axisLabel,
    chartArea,
  }
}
