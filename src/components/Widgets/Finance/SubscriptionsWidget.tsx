/**
 * Subscriptions Widget component
 * Subscription management interface
 *
 * @example
 * ```tsx
 * <SubscriptionsWidget
 *   subscriptions={[
 *     { id: '1', name: 'Netflix', amount: 15.99, period: 'month' },
 *   ]}
 * />
 * ```
 */

import { useMemo } from 'react'
import { View, Text, StyleSheet, ScrollView, type TextStyle } from 'react-native'
import type { ViewStyle } from 'react-native'
import { spacing } from '../../../tokens/spacing'
import { useThemeContext } from '../../../theme'
import type { ResolvedThemeMode } from '../../../tokens/colors'
import type { Theme } from '../../../theme/createTheme'

export interface Subscription {
  id: string
  name: string
  amount: number
  period: 'month' | 'year'
  status?: 'active' | 'cancelled' | 'pending'
}

export interface SubscriptionsWidgetProps {
  /**
   * Array of subscriptions
   */
  subscriptions?: Subscription[]

  /**
   * Total monthly cost
   */
  totalMonthly?: number

  /**
   * Custom container style
   */
  style?: ViewStyle
}

export function SubscriptionsWidget({
  subscriptions = [],
  totalMonthly,
  style,
}: SubscriptionsWidgetProps) {
  const { theme, tokens } = useThemeContext()
  const styles = useMemo(() => getStyles(theme, tokens), [theme, tokens])
  const totalValue = totalMonthly !== undefined ? `$${totalMonthly.toFixed(2)}` : undefined

  return (
    <View style={[styles.container, style]}>
      <View style={styles.header}>
        <Text style={styles.title}>Subscriptions</Text>
        {totalValue && <Text style={styles.total}>Total: {totalValue}/mo</Text>}
      </View>

      <ScrollView style={styles.scrollView}>
        {subscriptions.length === 0 ? (
          <Text style={styles.emptyText}>No subscriptions</Text>
        ) : (
          subscriptions.map((subscription) => (
            <View key={subscription.id} style={styles.subscriptionItem}>
              <View style={styles.subscriptionInfo}>
                <Text style={styles.subscriptionName}>{subscription.name}</Text>
                <Text style={styles.subscriptionPeriod}>
                  ${subscription.amount.toFixed(2)}/{subscription.period === 'month' ? 'mo' : 'yr'}
                </Text>
              </View>
              {subscription.status && (
                <View
                  style={[
                    styles.statusBadge,
                    subscription.status === 'active' && styles.statusActive,
                    subscription.status === 'cancelled' && styles.statusCancelled,
                    subscription.status === 'pending' && styles.statusPending,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      subscription.status === 'active' && styles.statusTextActive,
                      subscription.status === 'cancelled' && styles.statusTextCancelled,
                      subscription.status === 'pending' && styles.statusTextPending,
                    ]}
                  >
                    {subscription.status}
                  </Text>
                </View>
              )}
            </View>
          ))
        )}
      </ScrollView>
    </View>
  )
}

function getStyles(theme: ResolvedThemeMode, tokens: Theme) {
  const { colors } = tokens
  const typographyVariants = tokens.typographyVariants as Record<keyof Theme['typographyVariants'], TextStyle>
  return StyleSheet.create({
  container: {
    flexDirection: 'column',
    gap: spacing[12],
    width: 420,
    height: 434,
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
  total: {
    ...typographyVariants.paragraphSMedium,
    color: colors.text[theme].secondary,
  },
  scrollView: {
    flex: 1,
  },
  subscriptionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing[12],
    borderBottomWidth: 1,
    borderBottomColor: colors.border[theme].default,
  },
  subscriptionInfo: {
    flexDirection: 'column',
    gap: spacing[4],
    flex: 1,
  },
  subscriptionName: {
    ...typographyVariants.paragraphSMedium,
    color: colors.text[theme].primary,
  },
  subscriptionPeriod: {
    ...typographyVariants.captionRegular,
    color: colors.text[theme].tertiary,
  },
  statusBadge: {
    paddingHorizontal: spacing[8],
    paddingVertical: spacing[4],
    borderRadius: 4,
  },
  statusActive: {
    backgroundColor: (theme === 'dark' ? colors.success[900] : colors.success[50]),
  },
  statusCancelled: {
    backgroundColor: (theme === 'dark' ? colors.error[900] : colors.error[50]),
  },
  statusPending: {
    backgroundColor: (theme === 'dark' ? colors.warning[900] : colors.warning[50]),
  },
  statusText: {
    ...typographyVariants.captionMedium,
  },
  statusTextActive: {
    color: (theme === 'dark' ? colors.success[300] : colors.success[700]),
  },
  statusTextCancelled: {
    color: (theme === 'dark' ? colors.error[300] : colors.error[700]),
  },
  statusTextPending: {
    color: (theme === 'dark' ? colors.warning[300] : colors.warning[700]),
  },
  emptyText: {
    ...typographyVariants.paragraphSRegular,
    color: colors.text[theme].tertiary,
    textAlign: 'center',
    paddingVertical: spacing[24],
  },
})
}
