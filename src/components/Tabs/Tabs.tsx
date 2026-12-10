/**
 * Tabs component
 * Compound component for creating tab navigation
 *
 * @example
 * ```tsx
 * import { Tabs } from '@scaffald/ui'
 *
 * // Basic tabs
 * <Tabs defaultValue="tab1">
 *   <Tabs.Item value="tab1">
 *     <Tabs.Trigger>Tab 1</Tabs.Trigger>
 *     <Tabs.Content>Content 1</Tabs.Content>
 *   </Tabs.Item>
 *   <Tabs.Item value="tab2">
 *     <Tabs.Trigger>Tab 2</Tabs.Trigger>
 *     <Tabs.Content>Content 2</Tabs.Content>
 *   </Tabs.Item>
 * </Tabs>
 *
 * // With variants
 * <Tabs
 *   type="line"
 *   color="primary"
 *   size="lg"
 *   orientation="horizontal"
 *   defaultValue="tab1"
 * >
 *   <Tabs.Item value="tab1">
 *     <Tabs.Trigger iconStart={MyIcon}>Tab 1</Tabs.Trigger>
 *     <Tabs.Content>Content 1</Tabs.Content>
 *   </Tabs.Item>
 * </Tabs>
 * ```
 */

import { Children, isValidElement, cloneElement, useCallback, useId, useMemo } from 'react'
import { Platform, View } from 'react-native'
import { useResponsive } from '../../hooks/useResponsive'
import { isTouchSizing } from '../../hooks/useTouchSizing'
import type { TabsProps, TabItemProps } from './Tabs.types'
import { getTabsStyles, getTabListStyles } from './Tabs.styles'
import { useThemeContext } from '../../theme'
import { spacing } from '../../tokens/spacing'
import { TabsContext } from './TabsContext'
import { TabTrigger } from './TabTrigger'
import { TabContent } from './TabContent'
import { TabStrip } from './TabStrip'
import { useTabs } from './useTabs'
import { useRovingTabIndex } from '../../accessibility/useRovingTabIndex'

export { useTabsContext } from './TabsContext'

/** The component function behind an element, however it was authored. */
function componentTypeOf(el: React.ReactElement) {
  return el.type as React.FC & { displayName?: string }
}

/** Tolerates the displayName/name variants a bundler may leave behind. */
function isTabContent(t: React.FC & { displayName?: string }) {
  return t === TabContent || t?.displayName === 'TabContent' || t?.name === 'TabContent'
}

/** A readable name for an element, for the dev warning below. */
function nameOf(el: React.ReactElement) {
  const t = componentTypeOf(el)
  return typeof el.type === 'string' ? el.type : t?.displayName || t?.name || 'unknown'
}

/** Tolerates the displayName/name variants a bundler may leave behind. */
function isTabTrigger(t: React.FC & { displayName?: string }) {
  return t === TabTrigger || t?.displayName === 'TabTrigger' || t?.name === 'TabTrigger'
}

interface TabEntry {
  value: string
  disabled: boolean
  /** Whether the item carries a Tabs.Content, i.e. has a panel to point at. */
  hasPanel: boolean
}

/**
 * The tabs in order, read from the `Tabs.Item` children. The keyboard needs
 * the order (which tab is next, which is first) and the ids need an index.
 */
function collectTabEntries(children: React.ReactNode): TabEntry[] {
  const entries: TabEntry[] = []
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return
    const props = child.props as Partial<TabItemProps>
    if (typeof props.value !== 'string') return
    let hasTrigger = false
    let hasPanel = false
    Children.forEach(props.children, (itemChild) => {
      if (!isValidElement(itemChild)) return
      const type = componentTypeOf(itemChild)
      if (isTabTrigger(type)) hasTrigger = true
      else if (isTabContent(type)) hasPanel = true
    })
    if (!hasTrigger) return
    entries.push({ value: props.value, disabled: !!props.disabled, hasPanel })
  })
  return entries
}

interface SplitTabItem {
  value: string
  trigger: React.ReactElement
  content: React.ReactElement | null
  fullItem: React.ReactElement
}

/**
 * Each `Tabs.Item` child, with its trigger and its panel picked apart so the
 * two can be rendered in different places.
 */
function splitTabItems(children: React.ReactNode): SplitTabItem[] {
  const tabItems: SplitTabItem[] = []
  Children.forEach(children, (child) => {
    if (isValidElement(child)) {
      const itemValue = (child.props as TabItemProps).value
      const itemChildren = (child.props as TabItemProps).children
      const childrenArray = Children.toArray(itemChildren)

      let trigger: React.ReactElement | null = null
      let content: React.ReactElement | null = null

      childrenArray.forEach((itemChild) => {
        if (isValidElement(itemChild)) {
          const componentType = (itemChild as React.ReactElement).type
          const componentFn = componentType as React.FC & { displayName?: string }
          if (
            componentType === TabTrigger ||
            componentFn?.displayName === 'TabTrigger' ||
            componentFn?.name === 'TabTrigger'
          ) {
            trigger = itemChild as React.ReactElement
          } else if (
            componentType === TabContent ||
            componentFn?.displayName === 'TabContent' ||
            componentFn?.name === 'TabContent'
          ) {
            content = itemChild as React.ReactElement
          }
        }
      })

      if (trigger) {
        tabItems.push({
          value: itemValue,
          trigger,
          content,
          fullItem: child as React.ReactElement,
        })
      } else if (process.env.NODE_ENV !== 'production') {
        // Say so, rather than dropping it (#906).
        //
        // A child with no `TabTrigger` among its own children cannot become a
        // tab, and this branch used to discard it and move on — no render, no
        // warning, no DOM. `TabContent` never ran, so even the
        // "TabItem components must be used within a TabItem" throw inside
        // `useTabItemContext` never fired. That silence is what let four
        // screens ship with a tab strip over empty space (#896).
        const dropped = isTabContent(componentTypeOf(child))
          ? 'a Tabs.Content'
          : `<${nameOf(child)}>`
        console.warn(
          `[Tabs] Ignored ${dropped} passed directly to <Tabs>: it has no ` +
            'Tabs.Trigger among its children, so it cannot become a tab. ' +
            'Nest Tabs.Trigger and Tabs.Content inside a Tabs.Item:\n' +
            '  <Tabs.Item value="x">\n' +
            '    <Tabs.Trigger>X</Tabs.Trigger>\n' +
            '    <Tabs.Content>…</Tabs.Content>\n' +
            '  </Tabs.Item>'
        )
      }
    }
  })

  return tabItems
}

export function Tabs({
  value,
  defaultValue,
  onValueChange,
  type = 'default',
  color = 'gray',
  size = 'md',
  orientation = 'horizontal',
  disabled = false,
  fullWidth = false,
  contentVariant = 'default',
  triggerSizing = 'auto',
  scrollable = false,
  wrapBelow = 768,
  children,
  containerStyle,
}: TabsProps) {
  const { theme, tokens } = useThemeContext()

  const tabs = useTabs({
    value,
    defaultValue,
    onValueChange,
    type,
    color,
    size,
    orientation,
    disabled,
    fullWidth,
    contentVariant,
    triggerSizing,
  })

  // Keyboard and relationships (Scaffald/SaaS#1546). The tab list is one tab
  // stop: the selected tab is in the tab order, the arrow keys (Left/Right, or
  // Up/Down when vertical) move focus along the list and step over disabled
  // tabs, Home and End jump to the ends. Activation is manual: the keys move
  // focus, Enter or Space selects, so a tab whose `onValueChange` navigates or
  // loads is not triggered by passing over it.
  const entries = collectTabEntries(children)
  const entriesKey = entries
    .map((e) => `${e.value}\u0000${e.disabled ? 1 : 0}${e.hasPanel ? 1 : 0}`)
    .join('\u0001')
  // biome-ignore lint/correctness/useExhaustiveDependencies: entriesKey is the content of entries
  const stableEntries = useMemo(() => entries, [entriesKey])
  const baseId = `tabs-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const roving = useRovingTabIndex({
    items: stableEntries.length,
    selectedIndex: stableEntries.findIndex((e) => e.value === tabs.value),
    orientation,
    disabledItems: disabled
      ? stableEntries.map((_, i) => i)
      : stableEntries.flatMap((e, i) => (e.disabled ? [i] : [])),
  })
  const { getItemProps } = roving
  const getTriggerNavProps = useCallback(
    (itemValue: string) => {
      if (Platform.OS !== 'web') return {}
      const index = stableEntries.findIndex((e) => e.value === itemValue)
      if (index < 0) return {}
      const { tabIndex, onKeyDown, onFocus, onBlur, ref } = getItemProps(index)
      return {
        id: `${baseId}-tab-${index}`,
        'aria-controls': stableEntries[index].hasPanel ? `${baseId}-panel-${index}` : undefined,
        tabIndex,
        onKeyDown,
        onFocus,
        onBlur,
        ref,
      }
    },
    [stableEntries, baseId, getItemProps]
  )
  const getPanelProps = useCallback(
    (itemValue: string) => {
      if (Platform.OS !== 'web') return {}
      const index = stableEntries.findIndex((e) => e.value === itemValue)
      if (index < 0) return {}
      return { id: `${baseId}-panel-${index}`, 'aria-labelledby': `${baseId}-tab-${index}` }
    },
    [stableEntries, baseId]
  )
  const styles = getTabsStyles(orientation, fullWidth, theme)

  // Below `wrapBelow` a horizontal strip does not run off the right edge.
  // Folder tabs become one scrolling line there: wrapped onto two rows the
  // second row no longer touches the panel the folder belongs to
  // (Scaffald/SaaS#1534). The other types wrap, as before. `scrollable`
  // callers get the scrolling line at every width — they asked for one.
  const { width: viewportWidth } = useResponsive()
  const narrow = wrapBelow > 0 && viewportWidth > 0 && viewportWidth < wrapBelow
  const strip = orientation === 'horizontal' && (scrollable || (type === 'folder' && narrow))
  const shouldWrap = !strip && narrow
  // A scroller clips touch slop, so in a strip the tab itself is drawn at the
  // 44px target where a finger is the pointer (#1540).
  const stripLayout = strip ? { touch: isTouchSizing(viewportWidth) } : undefined
  const contextValue = { ...tabs, getTriggerNavProps, getPanelProps, strip: stripLayout }

  // Triggers and panels are rendered apart, in both orientations: the tab
  // list owns only tabs, and a panel's width never sizes its trigger.
  const tabItems = splitTabItems(children)

  if (orientation === 'horizontal') {
    return (
      <TabsContext.Provider value={contextValue}>
        <View style={[{ width: '100%', flexDirection: 'column' }, containerStyle]}>
          {strip ? (
            <TabStrip
              type={type}
              theme={theme}
              selectedIndex={tabItems.findIndex((item) => item.value === tabs.value)}
            >
              {tabItems.map((item, index) =>
                cloneElement(item.fullItem, {
                  key: item.value || `trigger-${index}`,
                  children: item.trigger,
                } as Partial<TabItemProps>)
              )}
            </TabStrip>
          ) : (
            <View
              accessibilityRole="tablist"
              role="tablist"
              aria-orientation="horizontal"
              style={getTabListStyles(orientation, theme, { wrap: shouldWrap, type }, tokens)}
            >
              {tabItems.map((item, index) => {
                return cloneElement(item.fullItem, {
                  key: item.value || `trigger-${index}`,
                  children: item.trigger,
                } as Partial<TabItemProps>)
              })}
            </View>
          )}
          {/* Content area - render content separately while preserving TabItem context */}
          <View style={{ width: '100%' }}>
            {tabItems.map((item, index) => {
              if (!item.content) return null
              return cloneElement(item.fullItem, {
                key: `content-${item.value || index}`,
                children: item.content,
                containerStyle: { alignSelf: 'stretch', flexGrow: 1, flexShrink: 1 },
              } as Partial<TabItemProps>)
            })}
          </View>
        </View>
      </TabsContext.Provider>
    )
  }

  // Vertical layout: the trigger column is the tab list (and draws the rail
  // the selected tab's indicator sits on); the panels sit beside it. Children
  // used to be rendered verbatim inside one `role="tablist"` root, which put
  // every tabpanel inside the tablist and left the indicator with no rail
  // (Scaffald/SaaS#1497).
  const hasPanels = tabItems.some((item) => item.content)
  return (
    <TabsContext.Provider value={contextValue}>
      <View style={[styles, { flexDirection: 'row', alignItems: 'flex-start' }, containerStyle]}>
        <View
          accessibilityRole="tablist"
          role="tablist"
          aria-orientation="vertical"
          style={getTabListStyles(orientation, theme, { type }, tokens)}
        >
          {tabItems.map((item, index) =>
            cloneElement(item.fullItem, {
              key: item.value || `trigger-${index}`,
              children: item.trigger,
            } as Partial<TabItemProps>)
          )}
        </View>
        {hasPanels ? (
          <View
            style={{ flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0, paddingLeft: spacing[16] }}
          >
            {tabItems.map((item, index) => {
              if (!item.content) return null
              return cloneElement(item.fullItem, {
                key: `content-${item.value || index}`,
                children: item.content,
                containerStyle: { alignSelf: 'stretch' },
              } as Partial<TabItemProps>)
            })}
          </View>
        ) : null}
      </View>
    </TabsContext.Provider>
  )
}
