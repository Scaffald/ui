/**
 * ListToolbar — search + one filter flyout + a removable chip strip + a count.
 *
 * Every list screen gets this same trio, in this order. The prototype's audit
 * called out two competing idioms — Find talent used a "Filters & sort · 5"
 * flyout beside a search field, while the recruiter pipeline and NationSearch
 * queue exposed loose inline chips with no flyout — so a user who learned one
 * screen could not predict the next. Our app has the same split between the
 * discover screens' MapFilterBar/SortDropdown pair and the ATS's
 * ApplicationsFilters.
 *
 * The chip strip is for filters ALREADY applied, so they can be removed
 * without reopening the flyout. It is not a second place to set them.
 *
 * @example
 * ```tsx
 * <ListToolbar
 *   searchValue={q}
 *   onSearchChange={setQ}
 *   searchPlaceholder="Search candidates..."
 *   activeFilterCount={2}
 *   filterContent={<MyFilters />}
 *   chips={[{ id: 'job', label: 'Job', value: 'Site Electrical Lead', onPress: open, onClear: clearJob }]}
 *   resultCount={14}
 *   resultNoun="case"
 * />
 * ```
 */

import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Filter, Search, X } from 'lucide-react-native'
import { useThemeContext } from '../../theme'
import { fontWeight } from '../../tokens/typography'
import { spacing } from '../../tokens/spacing'
import { Text } from '../Typography/Text'
import { Input } from '../Input'
import { Popover, PopoverContent } from '../Popover'
import { Tabs } from '../Tabs'
import { useLayoutWidth } from '../../hooks/useLayoutWidth'
import { hitSlopProps } from '../../accessibility/hitTarget'
import { navA11yState, navFocusRing, navWebBase, useNavInteraction } from '../Tabs/navInteraction'
import type { ListToolbarFilterChip, ListToolbarProps } from './ListToolbar.types'

// Corners are the theme's, so they are set where each piece is drawn; the
// stylesheet below keeps the layout.
export function ListToolbar({
  tabs,
  activeTab,
  onTabChange,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  renderSearch,
  filterContent,
  activeFilterCount = 0,
  filtersOpen,
  onFiltersOpenChange,
  chips,
  onClearAll,
  resultCount,
  resultNoun = 'result',
  resultNounPlural,
  actions,
  style,
  testID,
}: ListToolbarProps) {
  const { theme, tokens } = useThemeContext()
  const { colors, fontSize, radius } = tokens
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false)

  const isControlled = filtersOpen != null
  const open = isControlled ? filtersOpen : uncontrolledOpen
  const setOpen = (next: boolean) => {
    if (!isControlled) setUncontrolledOpen(next)
    onFiltersOpenChange?.(next)
  }

  const hasSearch = (searchValue ?? '').length > 0
  const showSearch = onSearchChange != null || renderSearch != null

  // One template: "{n} {noun}". Never "3 matches" here and "All jobs · 14"
  // there — that inconsistency is the whole reason this lives in one place.
  const countLabel =
    resultCount == null
      ? null
      : `${resultCount} ${resultCount === 1 ? resultNoun : (resultNounPlural ?? `${resultNoun}s`)}`

  const trigger = (
    <FilterTrigger
      open={open}
      activeFilterCount={activeFilterCount}
      onPress={() => setOpen(!open)}
    />
  )

  const hasTabs = tabs != null && tabs.length > 0
  // Below STACK_BELOW the toolbar is stacked rows on every platform: the
  // search takes the full width, and the filter trigger and the result count
  // share the line beneath it (Scaffald/SaaS#1140). A wrapping row left the
  // search sharing its line with the count at ~330–360px of content, and on
  // native Yoga sized that wrapping row to its first line only, drawing the
  // later lines over whatever came next (#1467).
  //
  // Both decisions read the toolbar's own width, not the window's: beside an
  // iPad's sidebar a 1032pt window leaves a ~700pt column (Scaffald/SaaS#1601).
  const { width, onLayout } = useLayoutWidth()
  const stacked = width > 0 && width < STACK_BELOW
  // Between the two, a row with actions does not fit on one line. It used to
  // wrap, and Yoga sized the wrapping row to its first line, so the actions
  // (a List/Cards toggle, a view switch) drew over the chips and the first
  // row of the list, outside their parent's bounds, where a tap never reached
  // them. Two explicit rows instead: search and filters, then count and
  // actions.
  const splitActions = !stacked && actions != null && width > 0 && width < ONE_ROW_MIN
  const showPrimaryRow =
    showSearch || filterContent != null || countLabel != null || actions != null

  // With tabs, the rows become the panel the tabs attach to: a hairline box
  // whose top edge is the strip's own hairline (the selected tab paints over
  // it in the panel colour, so tab and panel read as one shape — the
  // prototype's list screens). Without tabs nothing changes.
  const searchEl = showSearch ? (
    <View style={[styles.searchCell, stacked && styles.searchCellStacked]}>
      {renderSearch ? (
        renderSearch()
      ) : (
        <Input
          placeholder={searchPlaceholder}
          value={searchValue ?? ''}
          onChangeText={onSearchChange}
          iconStart={Search}
          iconEnd={hasSearch ? X : undefined}
          iconEndOnPress={hasSearch ? () => onSearchChange?.('') : undefined}
          iconEndAccessibilityLabel={hasSearch ? 'Clear search' : undefined}
        />
      )}
    </View>
  ) : null

  const filterEl = filterContent ? (
    <Popover
      placement="bottom"
      trigger="manual"
      open={open}
      onOpenChange={setOpen}
      offset={6}
      // The panel has no header of its own, so the dialog takes the trigger's
      // name (Scaffald/SaaS#1612).
      accessibilityLabel="Filters and sort"
      content={<PopoverContent>{filterContent}</PopoverContent>}
    >
      {trigger}
    </Popover>
  ) : null

  const countEl = countLabel ? (
    <Text
      style={{
        fontSize: fontSize.md,
        color: colors.text[theme].tertiary,
        fontVariant: ['tabular-nums'],
      }}
      numberOfLines={1}
    >
      {countLabel}
    </Text>
  ) : null

  const actionsEl = actions ? <View style={styles.actions}>{actions}</View> : null

  const body = (
    <View
      style={[
        styles.rows,
        hasTabs && [
          styles.panel,
          {
            backgroundColor: colors.bg[theme].default,
            borderColor: colors.border[theme].default,
            borderBottomLeftRadius: radius.lg,
            borderBottomRightRadius: radius.lg,
          },
        ],
      ]}
    >
      {showPrimaryRow ? (
        stacked ? (
          // Phone width: plain rows, no wrapping (see `stacked` above).
          <View style={styles.rows}>
            {searchEl}
            {filterEl || countEl ? (
              <View style={styles.inlineRow}>
                {filterEl}
                <View style={styles.spacer} />
                {countEl}
              </View>
            ) : null}
            {actionsEl}
          </View>
        ) : splitActions ? (
          <View style={styles.rows}>
            <View style={styles.primaryRow}>
              {searchEl}
              {filterEl}
            </View>
            <View style={styles.inlineRow}>
              {countEl}
              <View style={styles.spacer} />
              {actionsEl}
            </View>
          </View>
        ) : (
          <View style={styles.primaryRow}>
            {searchEl}
            {filterEl}
            <View style={styles.spacer} />
            {countEl}
            {actionsEl}
          </View>
        )
      ) : null}

      {chips && chips.length > 0 ? (
        <View style={styles.chipStrip}>
          {chips.map((chip) => (
            <FilterChip key={chip.id} chip={chip} />
          ))}

          {onClearAll ? <ClearAll onPress={onClearAll} /> : null}
        </View>
      ) : null}
    </View>
  )

  return (
    <View style={[styles.root, style]} testID={testID} onLayout={onLayout}>
      {hasTabs ? (
        <Tabs type="folder" value={activeTab ?? ''} onValueChange={(key) => onTabChange?.(key)}>
          {tabs.map((tab) => (
            <Tabs.Item key={tab.key} value={tab.key}>
              <Tabs.Trigger>
                {tab.count == null ? tab.label : `${tab.label} · ${tab.count}`}
              </Tabs.Trigger>
            </Tabs.Item>
          ))}
        </Tabs>
      ) : null}
      {body}
    </View>
  )
}

/**
 * "Filters & sort · n". Sits at the search field's height (40) so the row
 * reads as one control group; teal edge when open or filtering (interactive
 * accent, #983), amber count (it is context: how much is filtered).
 */
function FilterTrigger({
  open,
  activeFilterCount,
  onPress,
}: {
  open: boolean
  activeFilterCount: number
  onPress: () => void
}) {
  const { theme, tokens } = useThemeContext()
  const { colors, fontSize, lineHeight, radius } = tokens
  const { isHovered, isFocusVisible, interactiveProps } = useNavInteraction()
  const engaged = open || activeFilterCount > 0
  return (
    <Pressable
      onPress={onPress}
      {...interactiveProps}
      accessibilityRole="button"
      {...navA11yState({ expanded: open })}
      accessibilityLabel={
        activeFilterCount > 0 ? `Filters and sort, ${activeFilterCount} active` : 'Filters and sort'
      }
      style={({ pressed }) => [
        styles.filterTrigger,
        navWebBase(),
        {
          borderRadius: radius.lg,
          borderColor: engaged
            ? colors.border[theme].focus
            : isHovered
              ? colors.border[theme].emphasis
              : colors.border[theme].default,
          backgroundColor: pressed
            ? colors.bg[theme].muted
            : isHovered || open
              ? colors.bg[theme].subtle
              : colors.bg[theme].default,
        },
        navFocusRing(theme, isFocusVisible, undefined, tokens),
      ]}
    >
      <Filter size={16} strokeWidth={2} color={colors.icon[theme].subtle} />
      <Text
        numberOfLines={1}
        style={{
          fontSize: fontSize.md,
          lineHeight: lineHeight.sm,
          fontWeight: fontWeight.medium,
          color: colors.text[theme].primary,
        }}
      >
        Filters &amp; sort
      </Text>
      {activeFilterCount > 0 ? (
        <Text
          style={{
            fontSize: fontSize.md,
            lineHeight: lineHeight.sm,
            fontWeight: fontWeight.medium,
            fontVariant: ['tabular-nums'],
            color: colors.text[theme].attention,
          }}
        >
          · {activeFilterCount}
        </Text>
      ) : null}
    </Pressable>
  )
}

/** An applied filter: tap the label to edit it, the X to drop it. */
function FilterChip({ chip }: { chip: ListToolbarFilterChip }) {
  const { theme, tokens } = useThemeContext()
  const { colors, fontSize, lineHeight, radius } = tokens
  const label = useNavInteraction()
  const clear = useNavInteraction()
  return (
    <View
      style={[
        styles.chip,
        {
          borderRadius: radius.md,
          borderColor: chip.active ? colors.border[theme].attention : colors.border[theme].default,
          backgroundColor: chip.active
            ? colors.bg[theme].attention
            : label.isHovered
              ? colors.bg[theme].subtle
              : colors.bg[theme].default,
        },
      ]}
    >
      <Pressable
        onPress={chip.onPress}
        {...label.interactiveProps}
        accessibilityRole="button"
        style={[styles.chipLabel, { borderRadius: radius.xs }, navWebBase(), navFocusRing(theme, label.isFocusVisible, undefined, tokens)]}
      >
        <Text
          numberOfLines={1}
          style={{
            fontSize: fontSize.sm,
            lineHeight: lineHeight.sm,
            color: colors.text[theme].primary,
          }}
        >
          {chip.value ? `${chip.label}: ${chip.value}` : chip.label}
        </Text>
      </Pressable>
      {chip.onClear ? (
        <Pressable
          onPress={chip.onClear}
          {...clear.interactiveProps}
          accessibilityRole="button"
          accessibilityLabel={`Remove ${chip.label} filter`}
          // 12px glyph + 16 each side = a 44px target. Removing the
          // filter is the whole point of a removable chip, and at the
          // previous hitSlop of 8 that target was 28px — under the
          // comfortable minimum, on a control whose entire job is to
          // be tapped. The glyph stays small; only the target grows.
          {...hitSlopProps(16)}
          style={[styles.chipClear, { borderRadius: radius.xs }, navWebBase(), navFocusRing(theme, clear.isFocusVisible, undefined, tokens)]}
        >
          <X
            size={12}
            strokeWidth={2.25}
            color={clear.isHovered ? colors.icon[theme].default : colors.icon[theme].muted}
          />
        </Pressable>
      ) : null}
    </View>
  )
}

function ClearAll({ onPress }: { onPress: () => void }) {
  const { theme, tokens } = useThemeContext()
  const { colors, fontSize, lineHeight, radius } = tokens
  const { isHovered, isFocusVisible, interactiveProps } = useNavInteraction()
  return (
    <Pressable
      onPress={onPress}
      {...interactiveProps}
      accessibilityRole="button"
      accessibilityLabel="Clear all filters"
      {...hitSlopProps(8)}
      style={[styles.chipLabel, { borderRadius: radius.xs }, navWebBase(), navFocusRing(theme, isFocusVisible, undefined, tokens)]}
    >
      <Text
        style={{
          fontSize: fontSize.sm,
          lineHeight: lineHeight.sm,
          fontWeight: fontWeight.medium,
          color: colors.text[theme].emphasis,
          textDecorationLine: isHovered ? 'underline' : 'none',
        }}
      >
        Clear all
      </Text>
    </Pressable>
  )
}

/** Toolbar widths below this stack the toolbar instead of wrapping it. */
const STACK_BELOW = 600

/**
 * Toolbar widths below this move the actions to a second row. Search at its
 * 380 cap, the filter trigger (~150), a count and a two- or three-segment
 * view switch (~260) need about this much on one line.
 */
const ONE_ROW_MIN = 900

const styles = StyleSheet.create({
  root: {
    width: '100%',
  },
  rows: {
    gap: spacing[8],
  },
  panel: {
    borderWidth: 1,
    borderTopWidth: 0,
    padding: spacing[12],
  },
  // Never wraps: on native, Yoga sized a wrapping row to its first line and
  // drew the rest over what came next (#1467, Scaffald/SaaS#1601). The search
  // cell shrinks instead, and narrow toolbars split or stack above.
  primaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
  searchCell: {
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 200,
    maxWidth: 380,
  },
  searchCellStacked: {
    maxWidth: undefined,
    minWidth: 0,
  },
  inlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
  filterTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[6],
    minHeight: 40,
    paddingVertical: spacing[8],
    paddingHorizontal: spacing[12],
    borderWidth: 1,
  },
  spacer: {
    flexGrow: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
  chipStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing[8],
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
    minHeight: 28,
    paddingLeft: spacing[10],
    paddingRight: spacing[8],
    borderWidth: 1,
    maxWidth: '100%',
  },
  chipLabel: {
    flexShrink: 1,
  },
  chipClear: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 16,
    height: 16,
  },
})
