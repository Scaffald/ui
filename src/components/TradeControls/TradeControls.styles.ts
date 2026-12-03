/**
 * TradeControls component styles
 */

import type { ViewStyle } from 'react-native'
import { StyleSheet } from 'react-native'
import { colors } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { borderRadius } from '../../tokens/borders'
import type { ResolvedThemeMode } from '../../tokens/colors'

export function getContainerStyles(theme: ResolvedThemeMode = 'light'): ViewStyle {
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
    borderRadius: borderRadius.l,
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
