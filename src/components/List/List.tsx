/**
 * List component
 * Container component for displaying lists of items
 *
 * @example
 * ```tsx
 * import { List, ListItem } from '@scaffald/ui'
 *
 * <List title="List title">
 *   <ListItem variant="task" {...taskProps} />
 *   <ListItem variant="task" {...taskProps} />
 * </List>
 * ```
 */

import { Children, isValidElement } from 'react'
import { View, Text } from 'react-native'
import type { ListProps } from './List.types'
import { getListStyles } from './List.styles'
import { useThemeContext } from '../../theme'
import { ruleColor } from './dataInteraction'

export function List({
  title,
  children,
  style,
  gap = 12,
  divided = true,
  emptyState,
  accessibilityLabel,
}: ListProps) {
  const { theme, tokens } = useThemeContext()
  const styles = getListStyles(theme, gap, divided, tokens)
  const items = Children.toArray(children).filter((c) => isValidElement(c) || typeof c === 'string')

  return (
    <View
      style={[styles.container, style]}
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityRole="list"
    >
      {title && <Text style={styles.title}>{title}</Text>}
      {items.length === 0 && emptyState ? (
        emptyState
      ) : (
        <View style={styles.content}>
          {divided
            ? items.map((child, i) => (
                <View
                  key={isValidElement(child) && child.key != null ? child.key : i}
                  style={{
                    paddingVertical: gap / 2,
                    borderBottomWidth: i < items.length - 1 ? 1 : 0,
                    borderBottomColor: ruleColor(theme, tokens),
                  }}
                >
                  {child}
                </View>
              ))
            : children}
        </View>
      )}
    </View>
  )
}
