/**
 * Crypto Balance Widget component
 * Displays cryptocurrency balance information
 *
 * @example
 * ```tsx
 * <CryptoBalanceWidget
 *   symbol="BTC"
 *   balance={0.5}
 *   balanceUSD={22500}
 * />
 * ```
 */

import { useMemo } from 'react'
import { View, Text, StyleSheet, type TextStyle } from 'react-native'
import type { CryptoBalanceWidgetProps } from './CryptoWidget.types'
import { CircleChart } from '../Charts'
import { spacing } from '../../../tokens/spacing'
import { useThemeContext } from '../../../theme'
import type { ResolvedThemeMode } from '../../../tokens/colors'
import type { Theme } from '../../../theme/createTheme'

export function CryptoBalanceWidget({
  symbol,
  balance,
  balanceUSD,
  style,
}: CryptoBalanceWidgetProps) {
  const { theme, tokens } = useThemeContext()
  const { colors } = tokens
  const styles = useMemo(() => getStyles(theme, tokens), [theme, tokens])
  const balanceValue = typeof balance === 'number' ? balance.toFixed(8) : balance
  const usdValue =
    balanceUSD !== undefined
      ? typeof balanceUSD === 'number'
        ? `$${balanceUSD.toLocaleString()}`
        : balanceUSD
      : undefined

  return (
    <View style={[styles.container, style]}>
      <View style={styles.header}>
        <Text style={styles.title}>Balance</Text>
        <Text style={styles.symbol}>{symbol}</Text>
      </View>

      <View style={styles.balanceSection}>
        <Text style={styles.balance}>{balanceValue}</Text>
        {usdValue && <Text style={styles.usdBalance}>{usdValue}</Text>}
      </View>

      <View style={styles.chartSection}>
        <CircleChart variant="vertical" value={75} color={colors.primary[600]} />
      </View>
    </View>
  )
}

function getStyles(theme: ResolvedThemeMode, tokens: Theme) {
  const { colors } = tokens
  const typographyVariants = tokens.typographyVariants as Record<keyof Theme['typographyVariants'], TextStyle>
  return StyleSheet.create({
  container: {
    flexDirection: 'column',
    gap: spacing[16],
    padding: spacing[24],
    backgroundColor: colors.bg[theme].default,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border[theme].default,
    width: 593,
    minHeight: 282,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    ...typographyVariants.paragraphMMedium,
    color: colors.text[theme].primary,
  },
  symbol: {
    ...typographyVariants.paragraphSMedium,
    color: colors.text[theme].secondary,
  },
  balanceSection: {
    flexDirection: 'column',
    gap: spacing[8],
  },
  balance: {
    ...typographyVariants.h4SemiBold,
    color: colors.text[theme].primary,
  },
  usdBalance: {
    ...typographyVariants.paragraphSRegular,
    color: colors.text[theme].tertiary,
  },
  chartSection: {
    alignItems: 'center',
    justifyContent: 'center',
  },
})
}
