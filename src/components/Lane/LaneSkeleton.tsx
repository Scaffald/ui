/**
 * LaneSkeleton — the shape of a Lane list while it loads (Scaffald/SaaS#1531).
 *
 * A list screen that swaps its body for a centred spinner looks empty on a
 * slow connection, then jumps when the rows land. This holds the rows' place:
 * a stage header and a few rows with the same padding, rule and stacking
 * breakpoint as `Lane`, so the content arrives where the placeholder was.
 *
 * The blocks are `Skeleton`, which already holds still under "reduce motion".
 *
 * @example
 * ```tsx
 * if (isLoading) return <LaneSkeleton label="Loading applications" />
 * ```
 */

import { StyleSheet, View } from 'react-native'
import type { ViewStyle } from 'react-native'
import { useThemeContext } from '../../theme'
import { useResponsive } from '../../hooks/useResponsive'
import { colors } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { Skeleton } from '../Skeleton'

export interface LaneSkeletonProps {
  /** Rows to hold a place for. @default 4 */
  rows?: number
  /** Meta columns per row, as the loaded rows will have. @default 2 */
  columns?: number
  /** Show the age block the loaded rows lead with. @default true */
  showAge?: boolean
  /** Show a stage header above the rows, as `LaneGroup` draws. @default true */
  showHeader?: boolean
  /** Width below which rows stack, matching the loaded `Lane`s. @default 640 */
  stackBelow?: number
  /** What is loading, for a screen reader. @default "Loading" */
  label?: string
  style?: ViewStyle
  testID?: string
}

// Widths vary by row so the placeholder reads as a list, not a grid.
const TITLE_WIDTHS = ['46%', '38%', '52%', '42%'] as const
const SUBTITLE_WIDTHS = ['28%', '34%', '24%', '30%'] as const

export function LaneSkeleton({
  rows = 4,
  columns = 2,
  showAge = true,
  showHeader = true,
  stackBelow = 640,
  label = 'Loading',
  style,
  testID,
}: LaneSkeletonProps) {
  const { theme } = useThemeContext()
  const { width } = useResponsive()
  const stacked = width > 0 && width < stackBelow

  return (
    <View
      style={[styles.group, style]}
      testID={testID}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      aria-busy
    >
      {showHeader ? (
        <View style={styles.header}>
          <Skeleton width={8} height={8} shape="circle" />
          <Skeleton width={120} height={14} />
        </View>
      ) : null}
      {Array.from({ length: rows }, (_, row) => (
        <View
          // biome-ignore lint/suspicious/noArrayIndexKey: placeholders have no identity
          key={row}
          style={[
            styles.row,
            stacked && styles.rowStacked,
            { borderBottomColor: colors.border[theme].default },
          ]}
        >
          <View style={[styles.identity, stacked && styles.identityStacked]}>
            {showAge ? <Skeleton width={40} height={28} /> : null}
            <View style={styles.titleCell}>
              <Skeleton width={stacked ? 180 : TITLE_WIDTHS[row % TITLE_WIDTHS.length]} height={16} />
              <Skeleton
                width={stacked ? 120 : SUBTITLE_WIDTHS[row % SUBTITLE_WIDTHS.length]}
                height={12}
              />
            </View>
          </View>
          {columns > 0 ? (
            <View style={[styles.columns, stacked && styles.columnsStacked]}>
              {Array.from({ length: columns }, (_, column) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: placeholders have no identity
                <Skeleton key={column} width={stacked ? 140 : 88} height={12} />
              ))}
            </View>
          ) : null}
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  group: {
    width: '100%',
    gap: spacing[4],
    marginBottom: spacing[24],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
    paddingVertical: spacing[8],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[16],
    paddingVertical: spacing[12],
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowStacked: {
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: spacing[8],
    paddingVertical: spacing[16],
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[16],
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 200,
  },
  identityStacked: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  titleCell: {
    flexGrow: 1,
    flexShrink: 1,
    gap: spacing[6],
  },
  columns: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[16],
  },
  columnsStacked: {
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: spacing[4],
  },
})
