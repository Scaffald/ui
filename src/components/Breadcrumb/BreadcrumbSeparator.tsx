/**
 * BreadcrumbSeparator component
 * Chevron separator between breadcrumb items
 *
 * @example
 * ```tsx
 * import { BreadcrumbSeparator } from '@scaffald/ui'
 *
 * <BreadcrumbSeparator />
 * <BreadcrumbSeparator separator={<Text>/</Text>} />
 * ```
 */

import { View, StyleSheet } from 'react-native'
import type { BreadcrumbSeparatorProps } from './Breadcrumb.types'
import { ChevronIcon } from './BreadcrumbIcons'
import { useThemeContext } from '../../theme'
import { colors } from '../../tokens/colors'

/**
 * BreadcrumbSeparator component
 */
export function BreadcrumbSeparator({ separator, style }: BreadcrumbSeparatorProps) {
  const { theme } = useThemeContext()
  // A quiet glyph: the trail's words carry it, the chevron only spaces them.
  const separatorColor = colors.icon[theme].emphasis

  // If custom separator provided, render it
  if (separator) {
    return (
      <View style={[styles.container, style]} aria-hidden={true}>
        {separator}
      </View>
    )
  }

  // Default: chevron icon
  return (
    <View
      style={[styles.container, style]}
      accessibilityRole="none"
      aria-hidden={true}
      importantForAccessibility="no-hide-descendants"
    >
      <ChevronIcon size={14} strokeWidth={2} color={separatorColor} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
})
