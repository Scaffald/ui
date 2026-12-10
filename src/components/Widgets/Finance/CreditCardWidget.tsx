/**
 * Credit Card Widget component
 * Displays credit card information with optional limit indicator
 *
 * @example
 * ```tsx
 * <CreditCardWidget
 *   variant="Interactive - Credit Card"
 *   cardNumber="1234"
 *   cardholderName="John Doe"
 *   balance="$1,234.56"
 *   limit="$10,000"
 *   onPress={() => console.log('Card pressed')}
 * />
 * ```
 */

import { useMemo } from 'react'
import { View, Text, Pressable, StyleSheet, type TextStyle } from 'react-native'
import type { CreditCardWidgetProps } from './FinanceWidget.types'
import { spacing } from '../../../tokens/spacing'
import { useThemeContext } from '../../../theme'
import type { ResolvedThemeMode } from '../../../tokens/colors'
import type { Theme } from '../../../theme/createTheme'

export function CreditCardWidget({
  variant = 'Interactive - Credit Card',
  cardNumber,
  cardholderName,
  balance,
  limit,
  cardType,
  onPress,
  style,
}: CreditCardWidgetProps) {
  const { theme, tokens } = useThemeContext()
  const styles = useMemo(() => getStyles(theme, tokens), [theme, tokens])
  const showLimit = variant === 'Interactive - Credit Card - Limit On' && limit

  const content = (
    <View style={[styles.container, style]}>
      {cardType && <Text style={styles.cardType}>{cardType}</Text>}
      {cardNumber && (
        <Text style={styles.cardNumber}>**** **** **** {cardNumber}</Text>
      )}
      {cardholderName && <Text style={styles.cardholderName}>{cardholderName}</Text>}
      {balance && <Text style={styles.balance}>{balance}</Text>}
      {showLimit && limit && <Text style={styles.limit}>Limit: {limit}</Text>}
    </View>
  )

  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [pressed && styles.pressed]}>
        {content}
      </Pressable>
    )
  }

  return content
}

function getStyles(theme: ResolvedThemeMode, tokens: Theme) {
  const { colors } = tokens
  const typographyVariants = tokens.typographyVariants as Record<keyof Theme['typographyVariants'], TextStyle>
  return StyleSheet.create({
  container: {
    flexDirection: 'column',
    gap: spacing[8],
    padding: spacing[16],
    backgroundColor: colors.gray[800],
    borderRadius: 12,
    minHeight: 152,
    justifyContent: 'space-between',
  },
  pressed: {
    opacity: 0.8,
  },
  cardType: {
    ...typographyVariants.captionMedium,
    color: colors.text[theme].tertiary,
  },
  cardNumber: {
    ...typographyVariants.paragraphMMedium,
    color: colors.text[theme].quaternary,
    letterSpacing: 2,
  },
  cardholderName: {
    ...typographyVariants.paragraphSRegular,
    color: colors.text[theme].secondary,
  },
  balance: {
    ...typographyVariants.subtitleSemiBold,
    color: colors.text[theme].quaternary,
  },
  limit: {
    ...typographyVariants.captionRegular,
    color: colors.text[theme].tertiary,
  },
})
}
