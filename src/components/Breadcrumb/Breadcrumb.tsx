/**
 * Breadcrumb component
 * Navigation breadcrumb trail showing hierarchical page location
 *
 * @example
 * ```tsx
 * import { Breadcrumb } from '@scaffald/ui'
 *
 * // Basic breadcrumb
 * <Breadcrumb
 *   items={[
 *     { label: 'Home' },
 *     { label: 'Products' },
 *     { label: 'Current Page' }
 *   ]}
 *   currentIndex={2}
 * />
 *
 * // With navigation
 * <Breadcrumb
 *   items={[
 *     { label: 'Home', href: '/' },
 *     { label: 'Products', href: '/products' },
 *     { label: 'Current' }
 *   ]}
 *   currentIndex={2}
 *   onItemPress={(index, item) => navigate(item.href)}
 * />
 * ```
 */

import { View, StyleSheet } from 'react-native'
import type { BreadcrumbProps } from './Breadcrumb.types'
import { BreadcrumbItem, getBreadcrumbTextColor } from './BreadcrumbItem'
import { BreadcrumbSeparator } from './BreadcrumbSeparator'
import { HomeIcon } from './BreadcrumbIcons'
import { useThemeContext } from '../../theme'
import { useResponsive } from '../../hooks/useResponsive'
import { spacing } from '../../tokens/spacing'

/**
 * Breadcrumb component
 */
export function Breadcrumb({
  items,
  currentIndex,
  separator,
  showSeparator = true,
  showHomeIcon = true,
  homeIcon,
  interactive = true,
  onItemPress,
  style,
  itemStyle,
  linkLabelStyle,
  separatorStyle,
  ariaLabel = 'Breadcrumb',
  maxItems,
  collapseBelow = 768,
}: BreadcrumbProps) {
  const { theme, tokens } = useThemeContext()
  const { width: viewportWidth } = useResponsive()

  // Handle item press
  const handleItemPress = (index: number) => {
    const item = items[index]

    // Don't trigger for current page
    if (index === currentIndex) return

    // Call item-specific handler if exists
    if (item.onPress) {
      item.onPress()
      return
    }

    // Call global handler if exists
    if (onItemPress) {
      onItemPress(index, item)
    }
  }

  // The home glyph takes its crumb's text colour and the label's cap height
  // (16px against 12.5px text), so it reads as part of the word, not a badge.
  const homeIconColor = getBreadcrumbTextColor(theme, {
    active: currentIndex === 0,
    hovered: false,
    disabled: false,
  }, tokens)

  // How many crumbs fit.
  //
  // A four-level trail ran off a 390px screen and was cut mid-word — the LAST
  // crumb, which is the one worth reading, because it names where you are. So
  // below `collapseBelow` the trail falls back to "Home > … > Current" unless
  // the caller has already chosen its own `maxItems`.
  const effectiveMaxItems =
    maxItems ??
    (collapseBelow > 0 && viewportWidth > 0 && viewportWidth < collapseBelow ? 3 : undefined)

  // Each visible crumb keeps its index in `items`, so `currentIndex` and the
  // press handler still point at the right crumb once the middle collapses.
  // (They used to read the visible position: on a collapsed four-level trail
  // the current page lost its "active" weight and a tap on it navigated.)
  const visibleItems: Array<{ item: (typeof items)[number] | null; sourceIndex: number }> =
    effectiveMaxItems && items.length > effectiveMaxItems
      ? [
          { item: items[0], sourceIndex: 0 },
          { item: null, sourceIndex: -1 }, // the collapsed middle
          ...items
            .slice(-(effectiveMaxItems - 2))
            .map((item, i) => ({
              item,
              sourceIndex: items.length - (effectiveMaxItems - 2) + i,
            })),
        ]
      : items.map((item, i) => ({ item, sourceIndex: i }))

  return (
    <View style={style} role="navigation" aria-label={ariaLabel}>
      <View role="list" style={styles.container}>
        {visibleItems.map(({ item, sourceIndex }, index) => {
          const separatorEl =
            showSeparator && index < visibleItems.length - 1 ? (
              <BreadcrumbSeparator separator={separator} style={separatorStyle} />
            ) : null

          // The collapsed middle of a long trail.
          if (item == null) {
            return (
              <View key="ellipsis" role="listitem" style={styles.itemWrapper}>
                <BreadcrumbItem
                  label="…"
                  state="default"
                  interactive={false}
                  style={itemStyle}
                />
                {separatorEl}
              </View>
            )
          }

          const isActive = sourceIndex === currentIndex
          const itemState = isActive ? 'active' : 'default'

          // Get icon for first item
          const itemIcon =
            sourceIndex === 0 && showHomeIcon
              ? homeIcon || <HomeIcon size={16} strokeWidth={2} color={homeIconColor} />
              : item.icon

          return (
            <View key={item.id ?? sourceIndex} role="listitem" style={styles.itemWrapper}>
              <BreadcrumbItem
                label={item.label}
                icon={itemIcon}
                state={itemState}
                interactive={interactive && !item.disabled}
                disabled={item.disabled}
                onPress={() => handleItemPress(sourceIndex)}
                href={item.href}
                style={itemStyle}
                labelStyle={isActive ? undefined : linkLabelStyle}
              />
              {separatorEl}
            </View>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    // 6px either side of the chevron: the trail reads as one phrase rather
    // than a row of spaced-out buttons.
    columnGap: spacing[6],
    rowGap: spacing[4],
  },
  itemWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[6],
    flexShrink: 1,
    minWidth: 0,
  },
})
