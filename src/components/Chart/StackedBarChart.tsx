/**
 * StackedBarChart – stacked horizontal bars with SVG (no gifted-charts).
 */

import { View, Text } from 'react-native'
import Svg, { G, Rect } from 'react-native-svg'
import type { StackedBarChartProps } from './Chart.types'
import { useThemeContext } from '../../theme'
import { chartAxisText, chartSeriesColors } from './chartPalette'

export function StackedBarChart({
  data,
  height = 200,
  width: widthProp = 300,
  barWidth = 24,
  spacing = 8,
  maxValue: maxValueProp,
  colors: colorsProp,
}: StackedBarChartProps) {
  const { theme, tokens } = useThemeContext()
  const { fontSize } = tokens
  // The data palette, per theme — not a private set of blues.
  const colors = colorsProp ?? chartSeriesColors(theme, 6, tokens)
  const width = typeof widthProp === 'number' ? widthProp : 300
  const chartHeight = height - 28
  const barAreaHeight = chartHeight

  const allStackSums = data.map((d) => d.stacks.reduce((s, t) => s + t.value, 0))
  const maxSum = maxValueProp ?? Math.max(...allStackSums, 1)

  const barTotalWidth = data.length * barWidth + (data.length - 1) * spacing
  const startX = (width - barTotalWidth) / 2 + barWidth / 2 + spacing / 2

  return (
    <View style={{ width, height }} accessibilityRole="image" accessibilityLabel="Stacked bar chart">
      <Svg width={width} height={chartHeight} viewBox={`0 0 ${width} ${chartHeight}`}>
        {data.map((item, i) => {
          const x = startX + i * (barWidth + spacing) - barWidth / 2
          let offset = 0
          const total = item.stacks.reduce((s, t) => s + t.value, 0)
          const scale = total > 0 ? barAreaHeight / maxSum : 0

          return (
            <G key={item.label ?? `bar-${i}`}>
              {item.stacks.map((stack, j) => {
                const segHeight = stack.value * scale
                const y = barAreaHeight - offset - segHeight
                offset += segHeight
                const color =
                  stack.color ?? colors[j % colors.length]
                return (
                  <Rect
                    key={stack.label ?? `seg-${i}-${j}`}
                    x={x}
                    y={y}
                    width={barWidth}
                    height={Math.max(0, segHeight)}
                    fill={color}
                    rx={2}
                    ry={2}
                  />
                )
              })}
            </G>
          )
        })}
      </Svg>
      {data.some((d) => d.label) && (
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-around',
            paddingHorizontal: 8,
            marginTop: 6,
          }}
        >
          {data.map((item, i) => (
            <Text
              key={item.label ?? `label-${i}`}
              style={{ fontSize: fontSize.xxs, color: chartAxisText(theme, tokens), flex: 1, textAlign: 'center' }}
              numberOfLines={1}
            >
              {item.label ?? ''}
            </Text>
          ))}
        </View>
      )}
    </View>
  )
}
