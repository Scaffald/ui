/**
 * TradeControls component styles
 */

import type { ViewStyle } from 'react-native'
import { StyleSheet } from 'react-native'
import { spacing } from '../../tokens/spacing'
import { defaultTheme, type Theme } from '../../theme/createTheme'
import type { ResolvedThemeMode } from '../../tokens/colors'

export function getContainerStyles(
  theme: ResolvedThemeMode = 'light',
  /** From `useThemeTokens()`: the brand's colours and corners. */
  { colors, borderRadius }: Theme = defaultTheme
): ViewStyle {
  return {
    flexDirection: 'column',
    gap: spacing[16],
    padding: spacing[24],
    backgroundColor: colors.bg[theme].default,
    borderRadius: borderRadius.l,
    borderWidth: 1,
    borderColor: colors.border[theme].default,
  }
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'column',
    gap: spacing[16],
    padding: spacing[24],
    // The corner radius is the theme's: see getContainerStyles.
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing[8],
  },
  inputGroup: {
    flexDirection: 'column',
    gap: spacing[12],
  },
  balanceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing[8],
    paddingBottom: spacing[8],
  },
  actions: {
    flexDirection: 'column',
    gap: spacing[12],
    marginTop: spacing[8],
  },
})

export default styles
