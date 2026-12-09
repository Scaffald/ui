/**
 * Tabs component types
 * Mapped from Figma Forsured Design System
 */

import type { ReactNode } from 'react'
import type { ViewStyle, TextStyle, PressableProps } from 'react-native'
import type { IconComponent } from '../types'

/**
 * Tab type variants
 * - default: 2px underline indicator, no fill (the selected tab used to take a
 *   grey fill as well; the redesign keeps surfaces quiet)
 * - line: Border/underline indicator (2px selected, 1px unselected)
 * - shadow: Box shadow for selected tab
 * - folder: the SCF prototype's folder tabs — bordered tabs with rounded top
 *   corners on a hairline, the selected one attached to the panel below it
 */
export type TabType = 'default' | 'line' | 'shadow' | 'folder'

/**
 * Tab color variants
 * - gray: Base Gray color scheme
 * - primary: Primary Brand color scheme
 */
export type TabColor = 'gray' | 'primary'

/**
 * Tab size variants
 * - sm: Small (32px height horizontal, 115px width vertical)
 * - md: Medium (36px height horizontal, 125px width vertical)
 * - lg: Large (44px height horizontal, 136px width vertical)
 */
export type TabSize = 'sm' | 'md' | 'lg'

/**
 * Tab orientation
 * - horizontal: Tabs arranged horizontally (default)
 * - vertical: Tabs arranged vertically
 */
export type TabOrientation = 'horizontal' | 'vertical'

/**
 * Tab content variant
 * - default: Simple content with minimal padding
 * - bordered: Content with border, padding, and background for visual grouping
 */
export type TabContentVariant = 'default' | 'bordered'

/**
 * Tab state
 * - default: Unselected tab
 * - hover: Hover state (web only)
 * - selected: Active tab
 * - disabled: Disabled tab
 */
export type TabState = 'default' | 'hover' | 'selected' | 'disabled'

/**
 * Root Tabs component props
 */
export interface TabsProps {
  /**
   * Current active tab value (controlled mode)
   */
  value?: string

  /**
   * Default active tab value (uncontrolled mode)
   */
  defaultValue?: string

  /**
   * Callback when active tab changes
   */
  onValueChange?: (value: string) => void

  /**
   * Tab type variant
   * @default 'default'
   */
  type?: TabType

  /**
   * Tab color variant
   * @default 'gray'
   */
  color?: TabColor

  /**
   * Tab size variant
   * @default 'md'
   */
  size?: TabSize

  /**
   * Tab orientation
   * @default 'horizontal'
   */
  orientation?: TabOrientation

  /**
   * Disable all tabs
   * @default false
   */
  disabled?: boolean

  /**
   * Full width tabs
   * @default false
   */
  fullWidth?: boolean

  /**
   * Content variant styling
   * @default 'default'
   */
  contentVariant?: TabContentVariant

  /**
   * Tab trigger sizing mode
   * - 'auto': Width based on content (default)
   * - 'equal': All tabs have equal width (flex: 1)
   * - 'fixed': Fixed width based on size variant (horizontal only)
   * @default 'auto'
   */
  triggerSizing?: 'auto' | 'equal' | 'fixed'

  /**
   * When true and orientation is horizontal, the tabs are one line that
   * scrolls sideways when it does not fit, at every width. The selected tab
   * is kept in view.
   * @default false
   */
  scrollable?: boolean

  /**
   * Viewport width below which a horizontal tab strip stops running off the
   * right edge.
   *
   * Five tabs on a 390px screen put the last one half off-frame with nothing
   * saying the strip continued — so it read as the end of the list rather than
   * a tab you could reach. Below this width:
   *
   * - `type="folder"` becomes one line that scrolls sideways, keeps the
   *   selected tab in view and fades at an edge with more tabs past it.
   *   Wrapped, a folder's second row no longer touched its panel
   *   (Scaffald/SaaS#1534).
   * - every other type wraps onto more lines, which shows all the tabs.
   *
   * Ignored when `scrollable` is set: that caller gets the scrolling line at
   * every width. Set 0 to keep a single line that neither wraps nor scrolls.
   *
   * @default 768
   */
  wrapBelow?: number

  /**
   * Children tab items
   */
  children: ReactNode

  /**
   * Custom container style
   */
  containerStyle?: ViewStyle
}

/**
 * Tab item props
 * Individual tab item wrapper
 */
export interface TabItemProps {
  /**
   * Unique value for this tab
   */
  value: string

  /**
   * Whether this tab is disabled
   * @default false
   */
  disabled?: boolean

  /**
   * Children (TabTrigger and TabContent)
   */
  children: ReactNode

  /**
   * Custom container style
   */
  containerStyle?: ViewStyle
}

/**
 * Tab trigger props
 * Clickable tab button
 */
export interface TabTriggerProps extends Omit<PressableProps, 'style' | 'children'> {
  /**
   * Tab label content
   */
  children?: ReactNode

  /**
   * Icon to display at the start of the tab
   */
  iconStart?: IconComponent

  /**
   * Icon to display at the end of the tab
   */
  iconEnd?: IconComponent

  /**
   * Icon-only tab (no text)
   * @default false
   */
  iconOnly?: boolean

  /**
   * Custom container style
   */
  containerStyle?: ViewStyle

  /**
   * Custom text style
   */
  textStyle?: TextStyle

  /**
   * Press handler (optional, handled by Tabs context by default)
   */
  onPress?: () => void
}

/**
 * Tab content props
 * Panel content shown when tab is active
 */
export interface TabContentProps {
  /**
   * Content to display when tab is active
   */
  children: ReactNode

  // There is deliberately no `value` prop here (#906).
  //
  // One used to be declared, documented as "value that associates this content
  // panel with a TabTrigger (for Radix-style API) — when the active tab value
  // matches, this content is shown". Nothing ever read it. `TabContent` decides
  // purely on `useTabItemContext().isSelected`, so a panel written in that
  // Radix shape — as a sibling of the triggers rather than nested in its
  // `Tabs.Item` — rendered nothing at all.
  //
  // Four screens believed that docstring and shipped with empty tab panels,
  // including the IPIP share-link page, where the reader is someone outside the
  // account (#896, fixed in #899). Re-adding the prop without also teaching
  // `Tabs` to read it would restore the trap, so: nest `Tabs.Content` inside
  // its `Tabs.Item`, which is what every example and story does.

  /**
   * Custom container style
   */
  containerStyle?: ViewStyle

  /**
   * Custom content style
   */
  contentStyle?: TextStyle
}

/**
 * Tabs context value
 * Shared state and handlers for tabs component
 */
export interface TabsContextValue {
  /**
   * Current selected tab value
   */
  value: string

  /**
   * Handler to change selected tab
   */
  onValueChange: (value: string) => void

  /**
   * Tab type variant
   */
  type: TabType

  /**
   * Tab color variant
   */
  color: TabColor

  /**
   * Tab size variant
   */
  size: TabSize

  /**
   * Tab orientation
   */
  orientation: TabOrientation

  /**
   * Whether all tabs are disabled
   */
  disabled: boolean

  /**
   * Whether tabs should be full width
   */
  fullWidth: boolean

  /**
   * Content variant styling
   */
  contentVariant: TabContentVariant

  /**
   * Tab trigger sizing mode
   */
  triggerSizing: 'auto' | 'equal' | 'fixed'

  /**
   * Web keyboard and relationship props for the trigger of the tab with this
   * value: `id`, `aria-controls`, the roving `tabIndex`, the arrow-key handler
   * and a ref. Set by `Tabs`; absent from a bare `useTabs()` value, in which
   * case every trigger stays in the tab order as before.
   */
  getTriggerNavProps?: (value: string) => TabTriggerNavProps

  /**
   * `id` and `aria-labelledby` for the panel of the tab with this value.
   */
  getPanelProps?: (value: string) => TabPanelProps

  /**
   * Set while the triggers sit in the one-line scrolling strip (`scrollable`,
   * or folder tabs at a phone width). `touch` is true where a finger is the
   * pointer: the scroller clips touch slop, so the tab is drawn at 44px.
   */
  strip?: { touch: boolean }
}

/** What `getTriggerNavProps` returns. Empty on native. */
export interface TabTriggerNavProps {
  id?: string
  'aria-controls'?: string
  tabIndex?: number
  onKeyDown?: (event: { key: string; preventDefault: () => void; stopPropagation: () => void }) => void
  onFocus?: () => void
  onBlur?: (event?: { relatedTarget?: unknown; nativeEvent?: { relatedTarget?: unknown } }) => void
  ref?: (element: unknown) => void
}

/** What `getPanelProps` returns. Empty on native. */
export interface TabPanelProps {
  id?: string
  'aria-labelledby'?: string
}

/**
 * Tab item context value
 * Item-specific state
 */
export interface TabItemContextValue {
  /**
   * Whether this tab is selected
   */
  isSelected: boolean

  /**
   * Whether this tab is disabled
   */
  disabled: boolean

  /**
   * Tab value
   */
  value: string

  /**
   * Whether this tab is hovered
   */
  isHovered: boolean

  /**
   * Set hover state
   */
  setIsHovered: (hovered: boolean) => void

  /**
   * Get props for the trigger button
   */
  getTriggerProps: (onPressProp?: () => void) => any

  /**
   * Get props for the panel (`id`, `aria-labelledby`)
   */
  getPanelProps?: () => TabPanelProps
}

/**
 * Tab style configuration
 * Returned from style functions
 */
export interface TabStyleConfig {
  /**
   * Container style for tab trigger
   */
  container: ViewStyle

  /**
   * An absolutely-positioned layer drawn behind the label. The folder tab
   * draws its bordered, skewed shape here so the label itself stays flat.
   */
  backdrop?: ViewStyle

  /**
   * Text style for tab label
   */
  text: TextStyle

  /**
   * Icon color
   */
  iconColor: string
}
