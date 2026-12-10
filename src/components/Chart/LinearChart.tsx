/**
 * LinearChart component
 * Line chart with period support and optional sharpen variant
 *
 * @example
 * ```tsx
 * <LinearChart
 *   data={[
 *     { x: 0, y: 10 },
 *     { x: 1, y: 20 },
 *     { x: 2, y: 15 },
 *   ]}
 *   period="month"
 *   color="#3b82f6"
 *   showShadow={false}
 * />
 * ```
 */

import { useId } from 'react'
import { View } from 'react-native'
import Svg, { Path, Defs, LinearGradient, Stop } from 'react-native-svg'
import type { LinearChartProps } from './Chart.types'
import { pathThroughPoints } from './Chart.utils'
import { useThemeContext } from '../../theme'
import { chartAccent, chartSeriesColors } from './chartPalette'

export function LinearChart({
  color: colorProp,
  height = 247,
  width: widthProp = 847,
  showShadow = false,
  sharpen = false,
  series,
  data,
  style,
}: LinearChartProps) {
  const { theme, tokens } = useThemeContext()
  const gradientId = useId().replace(/:/g, '')
  const color = colorProp ?? chartAccent(theme, tokens)
  // Normalize width to number for calculations
  const width = typeof widthProp === 'string' ? parseFloat(widthProp) || 847 : widthProp

  // Use series if provided, otherwise use single data array
  const chartSeries = series || (data ? [{ name: 'default', data, color }] : [])

  if (chartSeries.length === 0) {
    return <View style={[{ width: width as number, height }, style]} />
  }

  // Get all Y values across all series for normalization
  const allYValues: number[] = []
  chartSeries.forEach((s) => {
    s.data.forEach((p) => {
      const yValue = typeof p === 'object' ? p.y : p
      allYValues.push(yValue)
    })
  })

  const maxY = Math.max(...allYValues, 1)
  const minY = Math.min(...allYValues, 0)
  const yRange = maxY - minY || 1

  // Generate paths for each series
  // Series without their own colour take the data palette in order, so a
  // two-line chart is teal and slate rather than two of the same.
  const paletteColors = chartSeriesColors(theme, chartSeries.length, tokens)
  const seriesPaths = chartSeries.map((s, seriesIndex) => {
    // Convert data points to coordinates
    const points = s.data.map((point, index) => {
      const xValue = typeof point === 'object' ? point.x : index
      const yValue = typeof point === 'object' ? point.y : point
      
      // Normalize X to index if not numeric
      const normalizedX = typeof xValue === 'string' 
        ? parseFloat(xValue) || index 
        : (typeof xValue === 'number' ? xValue : index)
      
      // Normalize Y to chart height
      const normalizedY = height - ((yValue - minY) / yRange) * height
      
      return { x: normalizedX, y: normalizedY }
    })

    // Normalize X values to fit width (0 to width)
    const xValues = points.map((p) => p.x)
    const minX = Math.min(...xValues)
    const maxX = Math.max(...xValues) || 1
    const xRange = maxX - minX || 1
    
    const normalizedPoints = points.map((p) => ({
      x: ((p.x - minX) / xRange) * width,
      y: p.y,
    }))

    return {
      // Already on the shared scale: generateLinePath would rescale each
      // series to itself (and flip it a second time).
      path: pathThroughPoints(normalizedPoints, !sharpen),
      color: s.color || (chartSeries.length > 1 ? paletteColors[seriesIndex] : color),
    }
  })

  return (
    <View style={[{ width: width as number, height }, style]}>
      <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <Defs>
          {showShadow && seriesPaths.map((seriesPath, index) => (
            <LinearGradient
              key={`shadow-${seriesPath.color}-${seriesPath.path.slice(0, 50)}`}
              id={`${gradientId}-area-${index}`}
              x1="0%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              <Stop offset="0%" stopColor={seriesPaths[index].color} stopOpacity="0.16" />
              <Stop offset="100%" stopColor={seriesPaths[index].color} stopOpacity="0" />
            </LinearGradient>
          ))}
        </Defs>

        {/* Shadow areas for each series */}
        {showShadow && seriesPaths.map((seriesPath, index) => (
          <Path
            key={`shadow-path-${seriesPath.color}-${seriesPath.path.slice(0, 50)}`}
            d={`${seriesPath.path} L ${width} ${height} L 0 ${height} Z`}
            fill={`url(#${gradientId}-area-${index})`}
          />
        ))}

        {/* Lines for each series */}
        {seriesPaths.map((seriesPath) => (
          <Path
            key={`line-${seriesPath.color}-${seriesPath.path.slice(0, 50)}`}
            d={seriesPath.path}
            fill="none"
            stroke={seriesPath.color}
            strokeWidth={sharpen ? '2' : '1.75'}
            strokeLinecap="round"
            strokeLinejoin={sharpen ? 'miter' : 'round'}
          />
        ))}
      </Svg>
    </View>
  )
}
