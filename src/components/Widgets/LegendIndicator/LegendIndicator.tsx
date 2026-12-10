/**
 * Legend Indicator component
 * Displays legend items with colored dots and labels
 *
 * @example
 * ```tsx
 * <LegendIndicator
 *   items={[
 *     { label: 'Current Period', color: '#10b981' },
 *     { label: 'Previous Period', color: '#af92d9' }
 *   ]}
 *   orientation="horizontal"
 * />
 * ```
 */

import { View, Text, StyleSheet } from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import type { LegendIndicatorProps } from './LegendIndicator.types'
import { useThemeContext } from '../../../theme'
import { spacing } from '../../../tokens/spacing'
import { fontWeight, letterSpacing } from '../../../tokens/typography'

export function LegendIndicator({
  items,
  orientation = 'horizontal',
  style,
}: LegendIndicatorProps) {
  const { theme, tokens } = useThemeContext()
  const { colors, fontSize, lineHeight } = tokens
  const containerStyle = orientation === 'vertical' ? styles.verticalContainer : styles.horizontalContainer

  return (
    <View style={[containerStyle, style]}>
      {items.map((item, index) => (
        <View
          key={index}
          style={orientation === 'vertical' ? styles.verticalItem : styles.horizontalItem}
        >
          <View style={styles.dotContainer} aria-hidden>
            <Svg width={8} height={8} viewBox="0 0 8 8">
              <Circle cx={4} cy={4} r={4} fill={item.color} />
            </Svg>
          </View>
          <Text
            style={[
              styles.label,
              // Caption/Regular: 12px, line-height 16px
              { fontSize: fontSize.xs, lineHeight: lineHeight.xs, color: colors.text[theme].secondary },
            ]}
          >
            {item.label}
          </Text>
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  horizontalContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: spacing[16],
    rowGap: spacing[4],
  },
  verticalContainer: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: spacing[8],
  },
  horizontalItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  verticalItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dotContainer: {
    width: 8,
    height: 8,
    marginRight: spacing[6],
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    // Roboto Regular; the size and line height come from the theme, in the component
    fontFamily: 'Roboto',
    fontWeight: fontWeight.regular, // 400
    letterSpacing: letterSpacing.normal, // 0
  },
})
