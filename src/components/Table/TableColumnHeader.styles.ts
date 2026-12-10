/**
 * TableColumnHeader component styles
 * All styles mapped from Figma Forsured Design System
 */

import type { ViewStyle, TextStyle, DimensionValue } from 'react-native'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { borderWidth } from '../../tokens/borders'
import { defaultTheme, type Theme } from '../../theme/createTheme'
import type { TableColumnHeaderState, TableColumnHeaderAlign } from './TableColumnHeader.types'

/**
 * Column header dimensions. The header sits on the page ground (no filled
 * band) and is ruled off from the body by a slightly firmer hairline than the
 * rows: the redesign's ruled table, not a boxed grid. Horizontal padding
 * matches the cells so headings sit on their columns' text edge.
 */
const HEADER_HEIGHT = 36
const HEADER_PADDING_H = spacing[16]
const HEADER_PADDING_V = spacing[8]

/**
 * Header style configuration interface
 */
export interface TableColumnHeaderStyleConfig {
  container: ViewStyle
  text: TextStyle
  iconColor?: string
}

/**
 * Get table column header styles based on state, alignment, and theme
 */
export function getTableColumnHeaderStyles(
  state: TableColumnHeaderState = 'default',
  align: TableColumnHeaderAlign = 'left',
  theme: ResolvedThemeMode = 'light',
  width?: number | string,
  /** From `useThemeTokens()`: the brand's colours and typefaces. */
  { colors, typographyVariants }: Theme = defaultTheme
): TableColumnHeaderStyleConfig {
  // Base container styles
  const baseContainer: ViewStyle = {
    height: HEADER_HEIGHT,
    paddingHorizontal: HEADER_PADDING_H,
    paddingVertical: HEADER_PADDING_V,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start',
    borderBottomWidth: borderWidth.thin,
    borderBottomColor: theme === 'dark' ? colors.border.dark.muted : colors.border.light.default,
    backgroundColor: 'transparent',
    gap: spacing[8],
    ...(width && { width: resolveColumnWidth(width) }),
  }

  // Base text styles
  const baseText: TextStyle = {
    fontFamily: typographyVariants.paragraphSMedium.fontFamily,
    fontSize: typographyVariants.paragraphSMedium.fontSize,
    fontWeight: typographyVariants.paragraphSMedium.fontWeight as TextStyle['fontWeight'],
    lineHeight: typographyVariants.paragraphSMedium.lineHeight,
    color: colors.text[theme].tertiary,
    textAlign: align,
  }

  // Empty state - return container with empty text style
  if (state === 'empty') {
    return {
      container: {
        ...baseContainer,
        paddingHorizontal: 0,
        paddingVertical: 0,
      },
      text: baseText,
    }
  }

  return {
    container: baseContainer,
    text: baseText,
    iconColor: colors.icon[theme].muted,
  }
}

/**
 * A column width of `'20%'` is a percentage, not 20px. `parseFloat` threw
 * the unit away, so every percentage column rendered a 20px-wide cell — on
 * web as well as native (#768). Percentages pass through (React Native
 * accepts them); other strings are treated as pixel numbers as before.
 */
export function resolveColumnWidth(width: number | string): DimensionValue | undefined {
  if (typeof width !== 'string') return width
  if (width.trim().endsWith('%')) return width.trim() as `${number}%`
  return Number.parseFloat(width) || undefined
}
