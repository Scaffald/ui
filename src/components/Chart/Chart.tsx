/**
 * Chart component
 * Main chart component with grid, axes, and labels
 *
 * @example
 * ```tsx
 * <Chart
 *   type="linear"
 *   xAxisLabels={['Jan', 'Feb', 'Mar']}
 *   yAxisLabels={[0, 25, 50, 75, 100]}
 *   period="month"
 *   showGrid={true}
 * >
 *   <LinearChart data={chartData} />
 * </Chart>
 * ```
 */

import { View, Text } from 'react-native'
import type { ChartProps } from './Chart.types'
import { getChartStyles } from './Chart.styles'
import { getPeriodLabels } from './Chart.utils'
import { useThemeContext } from '../../theme'
import { spacing } from '../../tokens/spacing'
import { chartGrid } from './chartPalette'

export function Chart({
  xAxisLabels: customXAxisLabels,
  yAxisLabels: customYAxisLabels,
  period,
  showGrid = true,
  height = 247,
  width: widthProp = 847,
  children,
  style,
}: ChartProps) {
  const { theme, tokens } = useThemeContext()
  const styles = getChartStyles(theme, tokens)

  // Normalize width to number for calculations
  const width = typeof widthProp === 'string' ? parseFloat(widthProp) || 847 : widthProp

  // Get x-axis labels from period or custom
  const xAxisLabels =
    customXAxisLabels || (period ? getPeriodLabels(period) : [])

  // Get y-axis labels (default: 0, 20, 40, 60, 80, 100)
  const yAxisLabels = customYAxisLabels || [0, 20, 40, 60, 80, 100]
  const maxY = Math.max(...yAxisLabels, 100)
  const minY = Math.min(...yAxisLabels, 0)
  const range = maxY - minY || 1

  // The plot sits right of the y labels and above the x labels. Gridlines and
  // their labels share one coordinate: value → y inside the plot, highest at
  // the top. (They were laid out separately — gridlines at full height, labels
  // spaced top-down in array order — so 0 printed at the top of the axis and
  // the lines missed their numbers.)
  const xAxisHeight = xAxisLabels.length > 0 ? spacing[24] : 0
  const plotHeight = height - xAxisHeight
  const plotLeft = Y_AXIS_WIDTH + spacing[8]
  const gridLines = [...yAxisLabels]
    .sort((a, b) => b - a)
    .map((label) => ({ y: ((maxY - label) / range) * plotHeight, label }))

  return (
    <View
      style={[styles.container, { width: width as number, height }, style]}
      accessibilityRole="image"
    >
      <View style={styles.chartArea}>
        {showGrid && (
          <View
            pointerEvents="none"
            style={{ position: 'absolute', top: 0, left: plotLeft, right: 0, height: plotHeight }}
          >
            {gridLines.map((gridLine) => (
              <View
                key={`grid-${gridLine.y}-${gridLine.label}`}
                style={{
                  position: 'absolute',
                  top: gridLine.y,
                  left: 0,
                  right: 0,
                  height: 1,
                  backgroundColor: chartGrid(theme, tokens),
                }}
              />
            ))}
          </View>
        )}

        {/* Y-axis labels, each centred on its gridline */}
        <View
          pointerEvents="none"
          style={{ position: 'absolute', left: 0, top: 0, width: Y_AXIS_WIDTH, height: plotHeight }}
        >
          {gridLines.map((gridLine) => (
            <Text
              key={`grid-label-${gridLine.y}-${gridLine.label}`}
              style={[
                styles.axisLabel,
                {
                  position: 'absolute',
                  right: 0,
                  top: gridLine.y - AXIS_LABEL_HALF,
                  textAlign: 'right',
                },
              ]}
            >
              {gridLine.label}
            </Text>
          ))}
        </View>

        {/* Chart Content */}
        <View
          style={{
            position: 'absolute',
            left: plotLeft,
            top: 0,
            right: 0,
            height: plotHeight,
            overflow: 'hidden',
          }}
        >
          {children}
        </View>

        {/* X-Axis Labels */}
        {xAxisLabels.length > 0 && (
          <View
            style={{
              position: 'absolute',
              bottom: 0,
              left: plotLeft,
              right: 0,
              height: xAxisHeight,
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
            }}
          >
            {xAxisLabels.map((label) => (
              <Text key={label} style={styles.axisLabel}>
                {label}
              </Text>
            ))}
          </View>
        )}
      </View>
    </View>
  )
}

/** Width of the y-axis label column. */
const Y_AXIS_WIDTH = spacing[32]
/** Half a caption line, to centre a label on its gridline. */
const AXIS_LABEL_HALF = 8
