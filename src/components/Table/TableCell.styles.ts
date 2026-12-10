/**
 * TableCell component styles
 * All styles mapped from Figma Forsured Design System
 */

import type { ViewStyle, TextStyle, DimensionValue } from 'react-native'
import { Platform } from 'react-native'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { borderWidth } from '../../tokens/borders'
import { defaultTheme, type Theme } from '../../theme/createTheme'
import { ruleColor, tabularNums } from '../List/dataInteraction'
import type { TableCellType, TableCellState, TableCellAlign } from './TableCell.types'

/**
 * Base cell dimensions. 52px rows (was 68) on the 4px grid: dense enough to
 * scan, tall enough for a 32px avatar with a two-line label. A minimum, not a
 * fixed height, so a wrapped value grows the row instead of clipping; the
 * row's cells stretch to match. 16px sides line cells up with their headings.
 */
const CELL_HEIGHT = 52
const CELL_PADDING = spacing[16]
const CELL_PADDING_V = spacing[8]

/**
 * Cell style configuration interface
 */
export interface TableCellStyleConfig {
  container: ViewStyle
  text?: TextStyle
  descriptionText?: TextStyle
  iconColor?: string
}

/**
 * Get table cell styles based on type, state, alignment, and theme
 */
export function getTableCellStyles(
  type: TableCellType = 'interactive-default',
  state: TableCellState = 'default',
  align: TableCellAlign = 'left',
  theme: ResolvedThemeMode = 'light',
  width?: number | string,
  /** From `useThemeTokens()`: the brand's colours and typefaces. */
  tokens: Theme = defaultTheme
): TableCellStyleConfig {
  const { colors, typographyVariants } = tokens
  // Base container styles
  const baseContainer: ViewStyle = {
    minHeight: CELL_HEIGHT,
    paddingHorizontal: CELL_PADDING,
    paddingVertical: CELL_PADDING_V,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start',
    // Ruled, on the ground: a hairline under each cell and no fill of its
    // own, so the row's hover / selected wash shows through.
    borderBottomWidth: borderWidth.thin,
    borderBottomColor: ruleColor(theme, tokens),
    backgroundColor: 'transparent',
    ...(width && { width: resolveColumnWidth(width) }),
  }

  // Base text styles. Regular weight: a table is read row by row, and a
  // page of medium-weight cells reads as a page of headings. Figures are
  // tabular so a column of numbers lines up on its digits.
  const baseText: TextStyle = {
    fontFamily: typographyVariants.paragraphSRegular.fontFamily,
    fontSize: typographyVariants.paragraphSRegular.fontSize,
    fontWeight: typographyVariants.paragraphSRegular.fontWeight as TextStyle['fontWeight'],
    lineHeight: typographyVariants.paragraphSRegular.lineHeight,
    color: colors.text[theme].primary,
    textAlign: align,
    ...tabularNums,
  }

  // Base description text styles - Paragraph S/Regular for description
  const descriptionText: TextStyle = {
    fontFamily: typographyVariants.paragraphSRegular.fontFamily,
    fontSize: typographyVariants.paragraphSRegular.fontSize,
    fontWeight: typographyVariants.paragraphSRegular.fontWeight as TextStyle['fontWeight'],
    lineHeight: typographyVariants.paragraphSRegular.lineHeight,
    color: colors.text[theme].tertiary,
    textAlign: align,
    ...tabularNums,
  }

  // Get type-specific styles
  return getTypeSpecificStyles(type, state, baseContainer, baseText, descriptionText, theme, tokens)
}

/**
 * Get type-specific styles
 */
function getTypeSpecificStyles(
  type: TableCellType,
  state: TableCellState,
  baseContainer: ViewStyle,
  baseText: TextStyle,
  descriptionText: TextStyle,
  theme: ResolvedThemeMode,
  tokens: Theme
): TableCellStyleConfig {
  const { colors } = tokens
  // Interactive cells
  if (type.startsWith('interactive-')) {
    return getInteractiveCellStyles(type, state, baseContainer, baseText, theme, tokens)
  }

  // Empty cell
  if (type === 'empty') {
    return {
      container: {
        ...baseContainer,
        paddingHorizontal: 0,
        paddingVertical: 0,
      },
    }
  }

  // Guideline cells (vertical dividers)
  if (type.startsWith('guideline-vertical-')) {
    return {
      container: {
        ...baseContainer,
        paddingHorizontal: CELL_PADDING,
        paddingVertical: 0,
        justifyContent: 'center',
        alignItems: 'flex-start',
        borderBottomWidth: 0,
      },
    }
  }

  // Checkbox/Radio/Switch only cells
  if (type === 'checkbox-only' || type === 'radio-only' || type === 'switch-only') {
    return {
      container: {
        ...baseContainer,
        justifyContent: 'center',
        alignItems: 'center',
      },
    }
  }

  // Icon cells (open/close)
  if (type === 'icon-open' || type === 'icon-close') {
    return {
      container: {
        ...baseContainer,
        justifyContent: 'center',
        alignItems: 'center',
      },
      iconColor: colors.icon[theme].muted,
    }
  }

  // Status cell
  if (type === 'status') {
    return {
      container: {
        ...baseContainer,
        gap: spacing[6],
      },
    }
  }

  // Labels cell
  if (type === 'labels') {
    return {
      container: {
        ...baseContainer,
        gap: spacing[6],
        flexWrap: 'wrap',
      },
    }
  }

  // Actions cell
  if (type === 'actions') {
    return {
      container: {
        ...baseContainer,
        justifyContent: 'flex-end',
        gap: spacing[4],
      },
      iconColor: colors.icon[theme].muted,
    }
  }

  // More cell
  if (type === 'more') {
    return {
      container: {
        ...baseContainer,
        justifyContent: 'center',
        alignItems: 'center',
      },
      iconColor: colors.icon[theme].muted,
    }
  }

  // Progress bar cell
  if (type === 'progress-bar') {
    return {
      container: {
        ...baseContainer,
        gap: spacing[6],
      },
    }
  }

  // Rating cell
  if (type === 'rating') {
    return {
      container: {
        ...baseContainer,
        gap: spacing[2],
        justifyContent: 'center',
      },
    }
  }

  // Chart cells
  if (type.startsWith('chart-')) {
    return {
      container: {
        ...baseContainer,
        gap: spacing[6],
      },
    }
  }

  // Default cell types (text, card, avatar, etc.)
  return {
    container: {
      ...baseContainer,
      gap: spacing[10],
    },
    text: baseText,
    descriptionText,
  }
}

/**
 * Get interactive cell styles based on state
 */
function getInteractiveCellStyles(
  type: TableCellType,
  state: TableCellState,
  baseContainer: ViewStyle,
  _baseText: TextStyle,
  theme: ResolvedThemeMode,
  { colors, typographyVariants }: Theme
): TableCellStyleConfig {
  // Determine state from type if not explicitly provided
  let actualState: TableCellState = state
  if (type === 'interactive-hover') {
    actualState = 'hover'
  } else if (type === 'interactive-focused') {
    actualState = 'focused'
  } else if (type === 'interactive-error') {
    actualState = 'error'
  }

  // Interactive cells use Paragraph S/Regular (not Medium)
  const interactiveText: TextStyle = {
    fontFamily: typographyVariants.paragraphSRegular.fontFamily,
    fontSize: typographyVariants.paragraphSRegular.fontSize,
    fontWeight: typographyVariants.paragraphSRegular.fontWeight as TextStyle['fontWeight'],
    lineHeight: typographyVariants.paragraphSRegular.lineHeight,
    color: colors.text[theme].primary,
    textAlign: 'left',
    ...tabularNums,
  }

  switch (actualState) {
    case 'hover':
      return {
        container: {
          ...baseContainer,
          backgroundColor: colors.bg[theme].subtle
        },
        text: interactiveText,
      }

    case 'focused':
      return {
        container: {
          ...baseContainer,
          // An inset teal ring: the cell is edited in place, so the ring
          // stays inside the row instead of overlapping its neighbours.
          ...(Platform.OS === 'web'
            ? { boxShadow: `inset 0 0 0 2px ${colors.border[theme].focus}` }
            : { borderWidth: 2, borderColor: colors.border[theme].focus }),
        },
        text: interactiveText,
      }

    case 'error':
      return {
        container: {
          ...baseContainer,
          ...(Platform.OS === 'web'
            ? { boxShadow: `inset 0 0 0 2px ${colors.border[theme].error}` }
            : { borderWidth: 2, borderColor: colors.border[theme].error }),
        },
        text: {
          ...interactiveText,
          color: colors.fg[theme].error,
        },
      }

    case 'disabled':
      return {
        container: {
          ...baseContainer,
          backgroundColor: colors.bg[theme].disabled,
        },
        text: {
          ...interactiveText,
          color: colors.text[theme].disabled,
        },
      }

    default:
      return {
        container: baseContainer,
        text: interactiveText,
      }
  }
}

/**
 * Get text cell styles with selection controls
 */
export function getTextCellStyles(
  state: TableCellState,
  align: TableCellAlign,
  theme: ResolvedThemeMode,
  width?: number | string,
  tokens: Theme = defaultTheme
): TableCellStyleConfig {
  return getTableCellStyles('text-default', state, align, theme, width, tokens)
}

/**
 * Get checkbox/radio/switch cell styles
 */
export function getSelectionCellStyles(
  type: 'checkbox-only' | 'radio-only' | 'switch-only',
  theme: ResolvedThemeMode,
  width?: number | string,
  tokens: Theme = defaultTheme
): TableCellStyleConfig {
  return getTableCellStyles(type, 'default', 'center', theme, width, tokens)
}

/**
 * Get icon cell styles
 */
export function getIconCellStyles(
  type: 'icon-open' | 'icon-close',
  theme: ResolvedThemeMode,
  width?: number | string,
  tokens: Theme = defaultTheme
): TableCellStyleConfig {
  return getTableCellStyles(type, 'default', 'center', theme, width, tokens)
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
