/**
 * MiniLinearChart component
 * Small linear chart for dashboards and cards
 *
 * @example
 * ```tsx
 * <MiniLinearChart
 *   data={[10, 20, 15, 30, 25]}
 *   shadow={true}
 *   color="#3b82f6"
 * />
 * ```
 */

import { useId } from 'react'
import { View } from 'react-native'
import Svg, { Path, Line, Defs, LinearGradient, Stop } from 'react-native-svg'
import type { MiniLinearChartProps } from './Chart.types'
import { generateLinePath } from './Chart.utils'
import { useThemeContext } from '../../theme'
import { chartAccent, chartGrid } from './chartPalette'

/**
 * A series with nothing to say: fewer than two points, or every point zero.
 * A KPI tile at zero drew a flat coloured line across its foot, which read as
 * a measured trend (Scaffald/SaaS#1119). It draws a quiet dashed baseline
 * instead, in the gridline colour, so the tile keeps its shape and the eye
 * goes to the empty figure, not to a line.
 */
export function isEmptySeries(data: readonly number[] | undefined | null): boolean {
  if (!data || data.length < 2) return true
  return data.every((v) => !Number.isFinite(v) || v === 0)
}

export function MiniLinearChart({
  data,
  shadow = true,
  color: colorProp,
  height = 59,
  width = 112,
  style,
}: MiniLinearChartProps) {
  const { theme, tokens } = useThemeContext()
  const gradientId = `mini-area-${useId().replace(/:/g, '')}`
  const color = colorProp ?? chartAccent(theme, tokens)
  // Inset by half the stroke so the line's caps are not clipped at the edges.
  const pad = 2

  if (isEmptySeries(data)) {
    return (
      <View style={[{ width, height }, style]} accessibilityLabel="No data">
        <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <Line
            x1={pad}
            x2={width - pad}
            y1={height - pad}
            y2={height - pad}
            stroke={chartGrid(theme, tokens)}
            strokeWidth={1.5}
            strokeDasharray="3 3"
            strokeLinecap="round"
          />
        </Svg>
      </View>
    )
  }

  const innerW = width - pad * 2
  const innerH = height - pad * 2
  const points = data.map((value, index) => ({
    x: (index / (data.length - 1 || 1)) * innerW,
    y: value,
  }))

  const path = generateLinePath(points, innerW, innerH, true)

  return (
    <View style={[{ width, height }, style]}>
      <Svg width={width} height={height} viewBox={`${-pad} ${-pad} ${width} ${height}`}>
        <Defs>
          {shadow && (
            <LinearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
              <Stop offset="0%" stopColor={color} stopOpacity="0.16" />
              <Stop offset="100%" stopColor={color} stopOpacity="0" />
            </LinearGradient>
          )}
        </Defs>

        {/* Area under the line */}
        {shadow && (
          <Path d={`${path} L ${innerW} ${innerH + pad} L 0 ${innerH + pad} Z`} fill={`url(#${gradientId})`} />
        )}

        {/* Line */}
        <Path
          d={path}
          fill="none"
          stroke={color}
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  )
}
