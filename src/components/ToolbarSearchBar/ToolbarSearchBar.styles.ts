/**
 * ToolbarSearchBar styles
 * iOS 26 glassmorphic search bar
 */

import type { ViewStyle, TextStyle } from 'react-native'
import { Platform } from 'react-native'
import { defaultTheme, type Theme } from '../../theme/createTheme'
import { spacing } from '../../tokens/spacing'
import { getFieldBoxStyle, getFieldPalette, getFieldSizes, getFieldTextStyle } from '../Input/field'
import type { ResolvedThemeMode } from '../../tokens/colors'

export interface ToolbarSearchBarStyleConfig {
  container: ViewStyle
  row: ViewStyle
  searchIcon: ViewStyle
  input: TextStyle
  trailingIcons: ViewStyle
  iconButton: ViewStyle
  placeholderColor: string
  textColor: string
  iconColor: string
}

export function getToolbarSearchBarStyles(
  theme: ResolvedThemeMode,
  focused = false,
  hovered = false,
  /** From `useControlScale()`: the box grows with the system text size. */
  controlScale = 1,
  /** From `useThemeContext()`: the brand's colours, typeface and corners. */
  tokens: Theme = defaultTheme
): ToolbarSearchBarStyleConfig {
  // The field anatomy at size `sm` (36): same radius, border, hover step and
  // focus ring as Input, so a toolbar search reads as the same control.
  const palette = getFieldPalette(theme, tokens)
  const container: ViewStyle = {
    ...getFieldBoxStyle(theme, 'sm', { focused, hovered }, {}, tokens),
    height: Math.round(getFieldSizes(tokens).sm.height * controlScale),
    paddingHorizontal: spacing[8],
    flex: 1,
  }

  const row: ViewStyle = {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[6],
  }

  const searchIcon: ViewStyle = {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  }

  const input: TextStyle = {
    ...getFieldTextStyle(theme, 'sm', {}, tokens),
    flex: 1,
    paddingVertical: 0,
    alignSelf: 'stretch',
  }

  if (Platform.OS === 'web') {
    const webInput = input as Record<string, unknown>
    webInput.outlineStyle = 'none'
  }

  const trailingIcons: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  }

  const iconButton: ViewStyle = {
    width: 24,
    height: 24,
    marginRight: -spacing[2],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: tokens.borderRadius.m,
  }

  return {
    container,
    row,
    searchIcon,
    input,
    trailingIcons,
    iconButton,
    placeholderColor: palette.placeholder,
    textColor: palette.text,
    iconColor: palette.icon,
  }
}
