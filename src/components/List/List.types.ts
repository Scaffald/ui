/**
 * List component types
 * Container component for displaying lists of items
 */

import type { ViewStyle } from 'react-native'
import type React from 'react'

/**
 * List component props
 */
export interface ListProps {
  /**
   * Optional title displayed above the list
   */
  title?: string

  /**
   * List items (ListItem components)
   */
  children: React.ReactNode

  /**
   * Custom container style
   */
  style?: ViewStyle

  /**
   * Gap between list items
   * @default 12
   */
  gap?: number

  /**
   * Rule a hairline between items (the redesign's ruled rows on the ground).
   * The gap is split above and below each rule.
   * @default true
   */
  divided?: boolean

  /**
   * Shown in place of the items when there are none
   */
  emptyState?: React.ReactNode

  /**
   * Accessibility label
   */
  accessibilityLabel?: string
}
