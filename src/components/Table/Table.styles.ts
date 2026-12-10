/**
 * Table component styles
 * All styles mapped from Figma Forsured Design System
 */

import type { ViewStyle } from 'react-native'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { borderWidth } from '../../tokens/borders'
import { defaultTheme, type Theme } from '../../theme/createTheme'
import { ruleColor } from '../List/dataInteraction'

/**
 * Table style configuration interface
 */
export interface TableStyleConfig {
  container: ViewStyle
  header: ViewStyle
  headerContent: ViewStyle
  headerActions: ViewStyle
  body: ViewStyle
  /** One row rendered as a card, below `stackBelow`. */
  stackedCard: ViewStyle
  /** A single label/value line inside that card. */
  stackedLine: ViewStyle
  /** The label half of a stacked line. */
  stackedLabel: ViewStyle
  /** The value half of a stacked line. */
  stackedValue: ViewStyle
  stackedContainer: ViewStyle
  footer: ViewStyle
}

/**
 * Get table styles based on theme
 */
export function getTableStyles(
  theme: ResolvedThemeMode = 'light',
  /** Label above value in a stacked card: the text has outgrown a row (#1580). */
  largeText = false,
  /** From `useThemeTokens()`: the brand's colours and corners. */
  tokens: Theme = defaultTheme
): TableStyleConfig {
  const { colors, borderRadius } = tokens
  return {
    // Content-sized, not `flex: 1`. With `flex: 1` inside a content-sized
    // parent, Chrome resolved this box to 116px and clipped the storage table
    // to a row and a half (#799); Yoga resolved it to zero (#768). A consumer
    // that wants the table to fill a bounded panel passes `style={{ flex: 1 }}`.
    // The table sits on the page ground: no card of its own (the redesign
    // prefers ruled rows on the ground to boxed cards). A consumer that wants
    // a panel wraps it in one.
    container: {
      backgroundColor: colors.bg[theme].default,
      borderRadius: borderRadius.m,
      overflow: 'hidden',
    },
    // Same surface as `container` — kept as its own key because stacked
    // rows and grid rows may yet diverge, and every call site names one.
    stackedContainer: {
      backgroundColor: colors.bg[theme].default,
      borderRadius: borderRadius.m,
      overflow: 'hidden',
    },
    // The toolbar above the grid. 12/16 rather than 32 all round: it is a
    // row of controls, not a section header.
    header: {
      paddingVertical: spacing[12],
      paddingHorizontal: spacing[16],
      borderBottomWidth: borderWidth.thin,
      borderBottomColor: ruleColor(theme, tokens),
      backgroundColor: colors.bg[theme].default,
    },
    headerContent: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing[12],
    },
    headerActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing[8],
    },
    // The horizontal scroller around the grid. Content-sized for the same
    // reason as `container`; it only ever needs to scroll sideways.
    body: {
      flexGrow: 0,
      flexShrink: 0,
    },
    stackedCard: {
      paddingHorizontal: spacing[16],
      paddingVertical: spacing[12],
      gap: spacing[4],
      borderBottomWidth: borderWidth.thin,
    },
    stackedLine: largeText
      ? { gap: spacing[2] }
      : {
          flexDirection: 'row',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: spacing[12],
        },
    // The label holds its width; the value is the half that gives.
    // Without this a long value (an email, a package name) pushed its own
    // label off the left edge and still overflowed the card by ~39px.
    stackedLabel: {
      flexShrink: 0,
    },
    // The value takes the right edge and is allowed to shrink; a long
    // organisation name should wrap rather than push its own label off-screen,
    // which is the overflow this whole mode exists to remove.
    stackedValue: {
      flexShrink: 1,
      // minWidth 0 is what actually lets a flex child wrap rather than
      // overflow — flexShrink alone does not, because the child's intrinsic
      // width is its floor until the minimum is lifted.
      minWidth: 0,
      alignItems: largeText ? 'flex-start' : 'flex-end',
    },
    // The last row already draws its rule; the footer only needs air.
    footer: {
      paddingVertical: spacing[12],
      paddingHorizontal: spacing[16],
      backgroundColor: colors.bg[theme].default,
    },
  }
}
