/**
 * Lane / LaneGroup — stage-grouped rows.
 *
 * The alternative to a kanban board when the board does not fit. Seven stages
 * already overflow a laptop; the recruiter flow has eleven and NationSearch
 * twelve. Rather than scrolling sideways through columns, stages stack as
 * full-width groups and each item is a row — so every row can carry the
 * columns a card cannot (score, source, assignee, days in stage) and the
 * whole thing reads top to bottom on any width.
 *
 * This sits BESIDE the existing Kanban rather than replacing it. Lanes is the
 * default view in the prototype; Board stays available.
 *
 * Rows lead with days-in-stage, not days-since-applied — the staleness signal
 * is the one number that says "act on this", and the current board does not
 * show it at all.
 *
 * @example
 * ```tsx
 * <LaneGroup title="New" count={7} hint="untouched — the first-response clock is running">
 *   <Lane age="8d" overdue title="Alice Chen" subtitle="Site Electrical Lead"
 *         columns={[<Text>score 88</Text>, <Text>Scaffald</Text>]}
 *         note="Overdue — screening decision" />
 * </LaneGroup>
 * ```
 */

import { Fragment } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import {
  focusRing,
  interactiveWebBase,
  ruleColor,
  rowSurface,
  useDataInteraction,
} from '../List/dataInteraction'
import { useThemeContext } from '../../theme'
import { useLayoutWidth } from '../../hooks/useLayoutWidth'
import { fontWeight } from '../../tokens/typography'
import { spacing } from '../../tokens/spacing'
import { Text } from '../Typography/Text'
import type { LaneGroupProps, LaneProps } from './Lane.types'

export function LaneGroup({
  title,
  count,
  hint,
  tone = 'neutral',
  action,
  children,
  emptyState,
  style,
  testID,
}: LaneGroupProps) {
  const { theme, tokens } = useThemeContext()
  const { colors, fontSize, lineHeight } = tokens

  const dot =
    tone === 'attention'
      ? colors.text[theme].attention
      : tone === 'active'
        ? colors.fg[theme].active
        : colors.text[theme].tertiary

  const isEmpty = count === 0

  return (
    // An empty stage is a single quiet line, not a full-height section. Seven
    // stages at the populated spacing turned an empty pipeline into ~2,200px
    // of scroll on a phone before the user reached anything at all — and an
    // empty board is exactly when they most need to see the whole shape.
    <View style={[styles.group, isEmpty && styles.groupEmpty, style]} testID={testID}>
      <View style={styles.groupHeader}>
        <View style={styles.groupHeaderLeft}>
          <View style={[styles.dot, { backgroundColor: dot }]} />
          <Text
            style={{
              fontSize: fontSize.lg,
              lineHeight: lineHeight.lg,
              fontWeight: fontWeight.semibold,
              color: colors.text[theme].primary,
            }}
          >
            {title}
          </Text>
          <Text
            style={{
              fontSize: fontSize.md,
              color: colors.text[theme].tertiary,
              fontVariant: ['tabular-nums'],
            }}
          >
            {count}
          </Text>
          {hint ? (
            <Text
              style={{ fontSize: fontSize.sm, color: colors.text[theme].tertiary, flexShrink: 1 }}
              numberOfLines={1}
            >
              {hint}
            </Text>
          ) : null}
        </View>
        {action ? <View>{action}</View> : null}
      </View>

      {isEmpty && emptyState ? <View style={styles.empty}>{emptyState}</View> : children}
    </View>
  )
}

export function Lane({
  age,
  ageLabel = 'in stage',
  overdue = false,
  title,
  subtitle,
  columns,
  actions,
  note,
  onPress,
  accessibilityRole = 'link',
  accessibilityLabel,
  stackBelow = 768,
  identityShare = 0.36,
  selected = false,
  style,
  testID,
}: LaneProps) {
  const { theme, tokens } = useThemeContext()
  const { colors, fontSize, lineHeight } = tokens
  // The row's own width, not the window's. On an iPad the sidebar leaves a
  // ~700pt column in a 1032pt window, so a window check drew the wide row
  // there and its cells ran into each other (Scaffald/SaaS#1602, #1603).
  const { width, onLayout } = useLayoutWidth()
  const stacked = width > 0 && width < stackBelow
  const { isHovered, isFocusVisible, interactiveProps } = useDataInteraction(!onPress)

  const visibleColumns = columns ?? []

  // Everything but the actions: the part of the row that opens it.
  const main = (
    <>
      <View
        style={[
          styles.identity,
          !stacked &&
            visibleColumns.length > 0 && [
              styles.identityBesideColumns,
              { flexBasis: `${Math.round(identityShare * 100)}%` },
            ],
          stacked && styles.identityStacked,
        ]}
      >
        {age ? (
          <View style={[styles.age, stacked && styles.ageStacked]}>
            <Text
              style={{
                fontSize: fontSize.lg,
                lineHeight: lineHeight.lg,
                fontWeight: fontWeight.semibold,
                fontVariant: ['tabular-nums'],
                color: overdue ? colors.text[theme].attention : colors.text[theme].primary,
              }}
            >
              {age}
            </Text>
            <Text
              style={{
                fontSize: fontSize.h6,
                letterSpacing: 1,
                textTransform: 'uppercase',
                color: colors.text[theme].tertiary,
              }}
            >
              {ageLabel}
            </Text>
          </View>
        ) : null}

        <View style={styles.titleCell}>
          {typeof title === 'string' ? (
            <Text
              style={{
                fontSize: fontSize.lg,
                lineHeight: lineHeight.lg,
                fontWeight: fontWeight.semibold,
                color: colors.text[theme].primary,
              }}
            >
              {title}
            </Text>
          ) : (
            title
          )}
          {subtitle != null ? (
            typeof subtitle === 'string' ? (
              <Text style={{ fontSize: fontSize.md, color: colors.text[theme].secondary }}>
                {subtitle}
              </Text>
            ) : (
              subtitle
            )
          ) : null}
        </View>
      </View>

      {visibleColumns.length > 0 ? (
        <View style={[styles.columns, stacked && styles.columnsStacked]}>
          {visibleColumns.map((col, i) => (
            // Columns are a fixed, ordered set defined by the calling screen —
            // never reordered, so the index is a stable identity here.
            <Fragment key={i}>
              <View style={[styles.column, stacked && styles.columnStacked]}>{col}</View>
            </Fragment>
          ))}
        </View>
      ) : null}

      {note != null ? (
        <View style={[styles.note, stacked && styles.noteStacked]}>
          {typeof note === 'string' ? (
            <Text
              style={{
                fontSize: fontSize.md,
                fontStyle: 'italic',
                color: overdue ? colors.text[theme].attention : colors.text[theme].tertiary,
              }}
            >
              {note}
            </Text>
          ) : (
            note
          )}
        </View>
      ) : null}
    </>
  )

  // The press covers the identity, columns and note — never the actions.
  //
  // This used to wrap the whole row in a Pressable with the button role, which
  // react-native-web renders as a <button>. Any control in `actions` (a Move
  // menu, an Edit button) then became a button inside a button: invalid HTML,
  // which the server-rendered page's parser splits apart, and a row whose
  // keyboard and screen-reader behaviour depended on which button won
  // (Scaffald/SaaS#1288). Callers worked around it with a link-role wrapper
  // of their own (#1285). Now the actions sit beside the pressable area, so a
  // press on them never reaches the row, and the pressable area is a link by
  // default — a row opens a record — which renders as a <div>.
  return (
    <View
      testID={testID}
      onLayout={onLayout}
      style={[
        styles.row,
        stacked && styles.rowStacked,
        {
          borderBottomColor: ruleColor(theme, tokens),
          // Hover lifts the whole row, actions included, so the row reads as
          // one object; the press itself stays on the main area.
          backgroundColor: rowSurface(theme, { hovered: isHovered, selected }, tokens),
        },
        style,
      ]}
    >
      {onPress ? (
        <Pressable
          onPress={onPress}
          testID={testID ? `${testID}-open` : undefined}
          accessibilityRole={accessibilityRole}
          accessibilityLabel={accessibilityLabel}
          accessibilityState={{ selected }}
          {...interactiveProps}
          style={({ pressed }) => [
            styles.main,
            stacked && styles.mainStacked,
            interactiveWebBase(),
            pressed && !selected && { backgroundColor: colors.bg[theme].muted },
            isFocusVisible && focusRing(theme, { inset: true }, tokens),
          ]}
        >
          {main}
        </Pressable>
      ) : (
        <View style={[styles.main, stacked && styles.mainStacked]}>{main}</View>
      )}

      {actions ? <View style={styles.actions}>{actions}</View> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  group: {
    width: '100%',
    gap: spacing[4],
    marginBottom: spacing[24],
  },
  groupEmpty: {
    gap: 0,
    marginBottom: spacing[8],
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[12],
    paddingVertical: spacing[8],
  },
  groupHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
    flexShrink: 1,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  empty: {
    // Indented to sit under the stage title, not under its dot.
    paddingVertical: spacing[4],
    paddingLeft: spacing[16],
    paddingBottom: spacing[12],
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
  // Identity, columns and note — the pressable part of the row. It takes
  // the row's slack so the actions stay at the right edge.
  main: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[16],
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 0,
  },
  mainStacked: {
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: spacing[8],
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[16],
    flexShrink: 1,
    minWidth: 200,
  },
  // Beside columns the identity takes a fixed share of the row rather than
  // its content's width. Sized to content, a long subtitle pushed that row's
  // columns right and a short one let them slide left, so on a wide window
  // no column lined up with the row above it.
  identityBesideColumns: {
    flexGrow: 0,
  },
  identityStacked: {
    flexBasis: 'auto',
    justifyContent: 'space-between',
    // Name first, age to its right.
    //
    // The wide row leads with age on purpose — it is the "act on this" number
    // and it wants the left edge. Stacked, that same order put a bare "17d /
    // IN STAGE" block on the left and pushed the candidate's name to the right
    // edge, ragged and second. On a phone the row IS the candidate, so the
    // name takes the left and the age keeps its prominence on the right.
    flexDirection: 'row-reverse',
    alignItems: 'flex-start',
  },
  ageStacked: {
    alignItems: 'flex-end',
    minWidth: 0,
    flexShrink: 0,
  },
  age: {
    alignItems: 'flex-start',
    minWidth: 64,
  },
  titleCell: {
    flexShrink: 1,
    gap: spacing[2],
  },
  columns: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[16],
    flexGrow: 1,
    flexShrink: 1,
  },
  columnsStacked: {
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: spacing[4],
  },
  column: {
    flexShrink: 1,
  },
  columnStacked: {
    width: '100%',
  },
  /** Wide: "Score 0" reads as one phrase. */
  columnLabelled: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing[4],
  },
  /** Stacked: label left, value right, so the values form a readable edge. */
  columnStackedLabelled: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing[8],
  },
  note: {
    flexShrink: 1,
    maxWidth: 260,
  },
  noteStacked: {
    maxWidth: undefined,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
})
