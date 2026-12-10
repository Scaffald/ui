/**
 * TableColumnHeader component
 * Column header with sorting and selection support
 *
 * @example
 * ```tsx
 * import { TableColumnHeader } from '@scaffald/ui'
 *
 * // Sortable header
 * <TableColumnHeader
 *   title="Name"
 *   sortable
 *   sortDirection="asc"
 *   onSort={(direction) => console.log('Sort:', direction)}
 * />
 *
 * // Header with checkbox
 * <TableColumnHeader
 *   title="Select All"
 *   showCheckbox
 *   checked={allSelected}
 *   onCheckboxChange={setAllSelected}
 * />
 * ```
 */

import { View, Text, Pressable, Platform } from 'react-native'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react-native'
import type { TableColumnHeaderProps, SortDirection } from './TableColumnHeader.types'
import { getTableColumnHeaderStyles } from './TableColumnHeader.styles'
import { useThemeContext } from '../../theme'
import { Checkbox } from '../Checkbox'
import { spacing } from '../../tokens/spacing'
import { focusRing, interactiveWebBase, useDataInteraction } from '../List/dataInteraction'

/**
 * TableColumnHeader component
 */
export function TableColumnHeader({
  title,
  sortable = false,
  sortDirection = null,
  onSort,
  showCheckbox = false,
  checked = false,
  onCheckboxChange,
  showRightIcon = true,
  state = 'default',
  width,
  align = 'left',
  style,
  textStyle,
  children,
  ...pressableProps
}: TableColumnHeaderProps) {
  const { theme, tokens } = useThemeContext()
  const { colors } = tokens
  const pressable = sortable && !!onSort
  const { isHovered, isFocusVisible, interactiveProps } = useDataInteraction(!pressable)

  // Get styles for current state, alignment, and theme
  const styles = getTableColumnHeaderStyles(state, align, theme, width, tokens)

  // Handle sort click
  const handleSort = () => {
    if (!sortable || !onSort) return

    // Cycle through sort directions: null -> asc -> desc -> null
    let newDirection: SortDirection = null
    if (sortDirection === null) {
      newDirection = 'asc'
    } else if (sortDirection === 'asc') {
      newDirection = 'desc'
    } else {
      newDirection = null
    }

    onSort(newDirection)
  }

  // Handle checkbox change
  const handleCheckboxChange = (newChecked: boolean) => {
    onCheckboxChange?.(newChecked)
  }

  // Render empty state
  if (state === 'empty') {
    return (
      <View
        style={[styles.container, style]}
        {...(Platform.OS === 'web' && ({ role: 'columnheader' } as object))}
      />
    )
  }

  const Container = pressable ? Pressable : View
  const sorted = sortDirection === 'asc' || sortDirection === 'desc'
  // The active column and a hovered sortable heading lift to the primary ink;
  // the rest stay in the quiet header tone.
  const titleColor = sorted || isHovered ? colors.text[theme].primary : undefined
  const ariaSort =
    sortDirection === 'asc' ? 'ascending' : sortDirection === 'desc' ? 'descending' : 'none'

  return (
    <Container
      {...(pressable ? interactiveProps : {})}
      {...(Platform.OS === 'web' && {
        role: 'columnheader',
        ...(sortable && { 'aria-sort': ariaSort }),
      })}
      // Native has no table semantics, so a sortable heading is a button
      // whose name carries the action. On web the columnheader role wins over
      // accessibilityRole and `aria-sort` carries the state, so the heading
      // keeps its own text as its name.
      {...(pressable &&
        Platform.OS !== 'web' && {
          accessibilityRole: 'button' as const,
          accessibilityLabel: `${title ?? ''}, sort ${sortDirection === 'asc' ? 'descending' : sortDirection === 'desc' ? 'off' : 'ascending'}`,
        })}
      onPress={sortable ? handleSort : undefined}
      // Only a Pressable calls a style function. A plain View was handed the
      // same function and dropped it, so an unsortable heading lost its
      // padding and its column width and collapsed to its text, out of line
      // with the cells under it (Scaffald/SaaS#1298).
      style={
        pressable
          ? ({ pressed }: { pressed: boolean }) => [
              styles.container,
              pressed && { backgroundColor: colors.bg[theme].muted },
              interactiveWebBase(),
              isFocusVisible && focusRing(theme, { inset: true }, tokens),
              style,
            ]
          : [styles.container, style]
      }
      {...pressableProps}
    >
      {/* Checkbox */}
      {showCheckbox && (
        <Checkbox
          checked={checked}
          onChange={handleCheckboxChange}
          size="md"
          color="primary"
          style={{ margin: 0 }}
        />
      )}

      {/* Title or custom content, with the sort glyph beside the words it
          sorts — not pushed to the far edge of the column, where it read as
          belonging to the next heading. */}
      <View
        style={{
          flexShrink: 1,
          flexDirection: align === 'right' ? 'row-reverse' : 'row',
          alignItems: 'center',
          gap: spacing[4],
        }}
      >
        {children ||
          (title && (
            <Text
              style={[styles.text, titleColor ? { color: titleColor } : null, textStyle]}
              numberOfLines={1}
            >
              {title}
            </Text>
          ))}

        {showRightIcon && sortable && (
          <View
            aria-hidden
            style={{ width: 12, height: 12, alignItems: 'center', justifyContent: 'center' }}
          >
            {sortDirection === 'asc' ? (
              <ArrowUp size={12} strokeWidth={2.25} color={colors.icon[theme].active} />
            ) : sortDirection === 'desc' ? (
              <ArrowDown size={12} strokeWidth={2.25} color={colors.icon[theme].active} />
            ) : (
              <ArrowUpDown
                size={12}
                strokeWidth={2}
                color={isHovered ? colors.icon[theme].muted : colors.icon[theme].emphasis}
              />
            )}
          </View>
        )}
      </View>
    </Container>
  )
}
