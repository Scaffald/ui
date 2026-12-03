/**
 * ProgressRing component
 * Circular progress indicator with centered label
 *
 * @example
 * ```tsx
 * <ProgressRing value={75} label="Skills" size="md" />
 * ```
 */

import { View, Text } from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import type { ProgressRingProps } from './Chart.types'
import { colors } from '../../tokens/colors'
import { useThemeContext } from '../../theme'
import { typography } from '../../tokens/typography'
import { chartAccent, chartTrack } from './chartPalette'

const RING_SIZES = {
  // Figures on the type scale (14 / 17 / 22) and labels at 11 — the old 8px
  // label was below any readable size.
  sm: { diameter: 56, strokeWidth: 4, valueFontSize: 14, labelFontSize: 11 },
  md: { diameter: 80, strokeWidth: 5, valueFontSize: 17, labelFontSize: 11 },
  lg: { diameter: 112, strokeWidth: 6, valueFontSize: 22, labelFontSize: 11 },
} as const

export function ProgressRing({
  value,
  label,
  size = 'md',
  color: colorProp,
  style,
}: ProgressRingProps) {
  const { theme: __theme } = useThemeContext()
  const t = __theme === 'dark' ? 'dark' : 'light'
  const color = colorProp ?? chartAccent(t)
  const clampedValue = Math.max(0, Math.min(100, value))
  const config = RING_SIZES[size]
  const { diameter, strokeWidth, valueFontSize, labelFontSize } = config

  const center = diameter / 2
  const radius = (diameter - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (clampedValue / 100) * circumference

  return (
    <View
      style={[
        {
          width: diameter,
          height: diameter,
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clampedValue) }}
    >
      <Svg width={diameter} height={diameter} viewBox={`0 0 ${diameter} ${diameter}`}>
        {/* Background ring */}
        <Circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={chartTrack(t)}
          strokeWidth={strokeWidth}
        />
        {/* Progress arc */}
        <Circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${center} ${center})`}
        />
      </Svg>

      {/* Center text overlay */}
      <View style={{ position: 'absolute', alignItems: 'center', justifyContent: 'center' }}>
        <Text
          style={{
            fontFamily: typography.body.fontFamily,
            fontSize: valueFontSize,
            fontWeight: '600',
            color: colors.text[t].primary,
            fontVariant: ['tabular-nums'],
          }}
        >
          {Math.round(clampedValue)}%
        </Text>
        {label && (
          <Text
            style={{
              fontFamily: typography.caption.fontFamily,
              fontSize: labelFontSize,
              color: colors.text[t].tertiary,
              marginTop: 1,
            }}
            numberOfLines={1}
          >
            {label}
          </Text>
        )}
      </View>
    </View>
  )
}
