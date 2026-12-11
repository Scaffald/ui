/**
 * BarChart component
 * Bar chart with variant support for different bar widths and layouts
 *
 * @example
 * ```tsx
 * <BarChart
 *   data={[10, 20, 15, 30, 25]}
 *   variant="1"
 *   colors={['#3b82f6', '#10b981', '#f59e0b']}
 * />
 * ```
 */

import { Platform, View } from 'react-native'
import Svg, { Rect } from 'react-native-svg'
import type { BarChartProps } from './Chart.types'
import { useThemeContext } from '../../theme'
import { chartAccent } from './chartPalette'
import { barHeights } from './Chart.utils'

export function BarChart({
  data,
  variant = '1',
  colors: customColors,
  height = 180,
  width: widthProp = 229,
  style,
}: BarChartProps) {
  const { theme, tokens } = useThemeContext()
  // Normalize width to number for calculations
  const width = typeof widthProp === 'string' ? parseFloat(widthProp) || 229 : widthProp

  // Validate and filter data
  const validatedData = (data ?? []).filter((value) => {
    if (!Number.isFinite(value)) {
      if (__DEV__) {
        console.warn('[BarChart] Invalid data value detected:', value)
      }
      return false
    }
    return true
  })

  if (validatedData.length === 0) {
    if (__DEV__ && (data?.length ?? 0) > 0) {
      console.warn('[BarChart] All data values were invalid or filtered out')
    }
    return (
      <View
        style={[{ width: width as number, height }, style]}
        accessible={true}
        accessibilityLabel="Empty bar chart with no data"
        accessibilityRole="image"
      />
    )
  }

  // Generate accessible description
  const maxValue = Math.max(...validatedData)
  const minValue = Math.min(...validatedData)
  const avgValue = validatedData.reduce((sum, val) => sum + val, 0) / validatedData.length
  const accessibilityLabel = `Bar chart with ${validatedData.length} bars. Values range from ${minValue.toFixed(1)} to ${maxValue.toFixed(1)}, with an average of ${avgValue.toFixed(1)}.`

  // One series, one colour: every bar is teal unless the caller colours them.
  // (It cycled blue / slate / indigo per bar — a rainbow for a single measure.)
  const chartColors = customColors || [chartAccent(theme, tokens)]
  const normalizedData = barHeights(validatedData, height)

  // Calculate bar dimensions based on variant
  let barWidth: number
  let gap: number

  switch (variant) {
    case '1':
      // Thin bars (8px)
      barWidth = 8
      gap = (width - barWidth * validatedData.length) / (validatedData.length + 1)
      break
    case '2':
      // Medium bars (8px, same as variant 1 but different spacing)
      barWidth = 8
      gap = (width - barWidth * validatedData.length) / (validatedData.length + 1)
      break
    case '3':
      // Thick bars (28px)
      barWidth = 28
      gap = (width - barWidth * validatedData.length) / (validatedData.length + 1)
      break
    default:
      barWidth = 8
      gap = (width - barWidth * validatedData.length) / (validatedData.length + 1)
  }

  return (
    <View
      style={[{ width: width as number, height }, style]}
      accessible={true}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="image"
    >
      <Svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        accessible={false}
        // The native prop has no web mapping and would reach the DOM; the
        // labelled wrapper above carries the chart's meaning on both.
        {...(Platform.OS === 'web'
          ? { 'aria-hidden': true }
          : { importantForAccessibility: 'no-hide-descendants' as const })}
      >
        {normalizedData.map((value, index) => {
          const x = gap + index * (barWidth + gap)
          const y = height - value
          const barHeight = value

          return (
            <Rect
              key={`bar-${x}-${y}`}
              x={x}
              y={y}
              width={barWidth}
              height={barHeight}
              fill={chartColors[index % chartColors.length]}
              rx={Math.min(barWidth / 2, 4)}
            />
          )
        })}
      </Svg>
    </View>
  )
}
