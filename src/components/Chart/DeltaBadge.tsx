/**
 * DeltaBadge component
 * Directional change indicator showing the difference between two values
 *
 * @example
 * ```tsx
 * <DeltaBadge current={4.2} previous={3.8} format="rating" />
 * // Renders: "+0.4 ▲" in green
 *
 * <DeltaBadge current={60} previous={75} format="percentage" />
 * // Renders: "-15% ▼" in red
 * ```
 */

import { View, Text } from 'react-native'
import type { DeltaBadgeProps } from './Chart.types'
import { colors } from '../../tokens/colors'
import { useThemeContext } from '../../theme'
import { typography, fontSize as fontSizes } from '../../tokens/typography'
import { borderRadius } from '../../tokens/borders'
import { getStatusTone } from '../StatusIndicator/statusTone'

export function DeltaBadge({
  current,
  previous,
  format = 'absolute',
  size = 'sm',
  style,
}: DeltaBadgeProps) {
  const { theme } = useThemeContext()
  const delta = current - previous
  const isPositive = delta > 0.05
  const isNegative = delta < -0.05
  const _isNeutral = !isPositive && !isNegative

  // Soft washes from the shared status palette, per theme. A flat delta is
  // neutral grey, never a coloured "0%".
  const tone = getStatusTone(isPositive ? 'success' : isNegative ? 'error' : 'neutral', theme)
  const badgeColor = isNegative || isPositive ? tone.softFg : colors.text[theme].tertiary
  const bgColor = tone.softBg

  const arrow = isPositive ? '▲' : isNegative ? '▼' : '—'

  let displayValue: string
  switch (format) {
    case 'percentage': {
      const pctDelta = previous !== 0 ? ((delta / previous) * 100) : 0
      displayValue = `${isPositive ? '+' : ''}${Math.round(pctDelta)}%`
      break
    }
    case 'rating':
      displayValue = `${isPositive ? '+' : ''}${delta.toFixed(1)}`
      break
    default:
      displayValue = `${isPositive ? '+' : ''}${Number.isInteger(delta) ? delta : delta.toFixed(1)}`
  }

  const fontSize = size === 'sm' ? fontSizes.xxs : fontSizes.sm
  const paddingH = size === 'sm' ? 6 : 8
  const paddingV = size === 'sm' ? 1 : 2

  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: bgColor,
          borderRadius: borderRadius.xs,
          paddingHorizontal: paddingH,
          paddingVertical: paddingV,
          alignSelf: 'flex-start',
        },
        style,
      ]}
    >
      <Text
        style={{
          fontFamily: typography.caption.fontFamily,
          fontSize,
          fontWeight: '600',
          color: badgeColor,
          fontVariant: ['lining-nums', 'tabular-nums'],
        }}
      >
        {displayValue} {arrow}
      </Text>
    </View>
  )
}
