import type { ComponentType, ReactNode } from 'react'
import type { GestureResponderEvent, StyleProp, TextStyle, ViewStyle } from 'react-native'
import type { LinkProps } from '../../navigation/link'

export interface NavItemProps extends LinkProps {
  /** The words on the item, and its name. An item that shows only an icon names itself with `accessibilityLabel`. */
  label?: string
  /** Any icon component taking `size` and `color`. */
  icon?: ComponentType<{ size?: number; color?: string }>
  iconSize?: number
  /** Drawn in place of the icon and label, for an item that is more than words (a logo, two lines). */
  children?: ReactNode
  /**
   * Where the visitor is. `page` (or `true`) is this exact page; `section` is
   * a page beneath it. Announced with `aria-current`.
   */
  current?: boolean | 'page' | 'section'
  /**
   * The edge that carries the bar marking the current item, so it never rests
   * on colour alone. The edge keeps its room either way: nothing shifts.
   */
  marker?: 'top' | 'bottom' | 'start' | 'none'
  /** The icon above the label, as in a bar along the bottom of a phone. */
  stacked?: boolean
  /** For an item that opens a menu. */
  expanded?: boolean
  disabled?: boolean
  onPress?: (event: GestureResponderEvent) => void
  onPressIn?: (event: GestureResponderEvent) => void
  accessibilityLabel?: string
  /** Text and icon, for a bar with a ground of its own. Defaults to the theme's. */
  color?: string
  currentColor?: string
  markerColor?: string
  /** The focus ring, where the theme's would not show against the bar. */
  ringColor?: string
  style?: StyleProp<ViewStyle>
  labelStyle?: StyleProp<TextStyle>
  currentLabelStyle?: StyleProp<TextStyle>
  id?: string
  testID?: string
}
