/**
 * SearchAccessory styles
 * iOS 26 search accessory with optional scope segmented control
 */

import type { ViewStyle } from 'react-native'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'

export interface SearchAccessoryStyleConfig {
  container: ViewStyle
  row: ViewStyle
  searchWrapper: ViewStyle
  scopeWrapper: ViewStyle
}

export function getSearchAccessoryStyles(
  _theme: ResolvedThemeMode,
): SearchAccessoryStyleConfig {
  const container: ViewStyle = {
    paddingHorizontal: spacing[16],
    paddingVertical: spacing[8],
  }

  const row: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  }

  const searchWrapper: ViewStyle = {
    flex: 1,
  }

  const scopeWrapper: ViewStyle = {
    flexShrink: 0,
  }

  return { container, row, searchWrapper, scopeWrapper }
}
