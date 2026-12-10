/**
 * Virtual Cards Widget component
 * Card management interface for virtual cards
 *
 * @example
 * ```tsx
 * <VirtualCardsWidget
 *   cards={[
 *     { id: '1', name: 'Card 1', last4: '1234' },
 *   ]}
 *   onCreateCard={() => console.log('Create card')}
 * />
 * ```
 */

import { useMemo } from 'react'
import { View, Text, Pressable, StyleSheet, type TextStyle } from 'react-native'
import type { ViewStyle } from 'react-native'
import { CreditCardWidget } from './CreditCardWidget'
import { spacing } from '../../../tokens/spacing'
import { useThemeContext } from '../../../theme'
import type { ResolvedThemeMode } from '../../../tokens/colors'
import type { Theme } from '../../../theme/createTheme'

export interface VirtualCard {
  id: string
  name: string
  last4: string
  balance?: string
  limit?: string
}

export interface VirtualCardsWidgetProps {
  /**
   * Array of virtual cards
   */
  cards?: VirtualCard[]

  /**
   * Create new card handler
   */
  onCreateCard?: () => void

  /**
   * Custom container style
   */
  style?: ViewStyle
}

export function VirtualCardsWidget({
  cards = [],
  onCreateCard,
  style,
}: VirtualCardsWidgetProps) {
  const { theme, tokens } = useThemeContext()
  const styles = useMemo(() => getStyles(theme, tokens), [theme, tokens])
  return (
    <View style={[styles.container, style]}>
      <Text style={styles.title}>Virtual Cards</Text>

      <View style={styles.cardsList}>
        {cards.map((card) => (
          <CreditCardWidget
            key={card.id}
            variant="Interactive - Credit Card"
            cardNumber={card.last4}
            balance={card.balance}
            limit={card.limit}
          />
        ))}

        {onCreateCard && (
          <Pressable onPress={onCreateCard} style={styles.createButton}>
            <Text style={styles.createButtonText}>+ Create New Card</Text>
          </Pressable>
        )}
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
    width: 320,
    minHeight: 275,
  },
  title: {
    ...typographyVariants.paragraphMMedium,
    color: colors.text[theme].primary,
  },
  cardsList: {
    flexDirection: 'column',
    gap: spacing[12],
  },
  createButton: {
    padding: spacing[16],
    backgroundColor: colors.bg[theme].subtle,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border[theme].default,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 152,
  },
  createButtonText: {
    ...typographyVariants.paragraphMMedium,
    color: colors.primary[500],
  },
})
}
