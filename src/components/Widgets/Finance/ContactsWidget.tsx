/**
 * Contacts Widget component
 * Contact list interface for finance contacts
 *
 * @example
 * ```tsx
 * <ContactsWidget
 *   contacts={[
 *     { id: '1', name: 'John Doe', email: 'john@example.com' },
 *   ]}
 * />
 * ```
 */

import { useMemo } from 'react'
import { View, Text, StyleSheet, ScrollView, Pressable, type TextStyle } from 'react-native'
import type { ViewStyle } from 'react-native'
import { spacing } from '../../../tokens/spacing'
import { useThemeContext } from '../../../theme'
import type { ResolvedThemeMode } from '../../../tokens/colors'
import type { Theme } from '../../../theme/createTheme'

export interface Contact {
  id: string
  name: string
  email?: string
  avatar?: string
}

export interface ContactsWidgetProps {
  /**
   * Array of contacts
   */
  contacts?: Contact[]

  /**
   * On contact press handler
   */
  onContactPress?: (contact: Contact) => void

  /**
   * Custom container style
   */
  style?: ViewStyle
}

export function ContactsWidget({
  contacts = [],
  onContactPress,
  style,
}: ContactsWidgetProps) {
  const { theme, tokens } = useThemeContext()
  const styles = useMemo(() => getStyles(theme, tokens), [theme, tokens])
  return (
    <View style={[styles.container, style]}>
      <Text style={styles.title}>Contacts</Text>

      <ScrollView style={styles.scrollView}>
        {contacts.length === 0 ? (
          <Text style={styles.emptyText}>No contacts</Text>
        ) : (
          contacts.map((contact) => (
            <Pressable
              key={contact.id}
              onPress={() => onContactPress?.(contact)}
              style={({ pressed }) => [styles.contactItem, pressed && styles.contactItemPressed]}
            >
              {contact.avatar ? (
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {contact.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .toUpperCase()}
                  </Text>
                </View>
              ) : (
                <View style={styles.avatarPlaceholder} />
              )}
              <View style={styles.contactInfo}>
                <Text style={styles.contactName}>{contact.name}</Text>
                {contact.email && <Text style={styles.contactEmail}>{contact.email}</Text>}
              </View>
            </Pressable>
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
    width: 400,
    height: 432,
  },
  title: {
    ...typographyVariants.paragraphMMedium,
    color: colors.text[theme].primary,
  },
  scrollView: {
    flex: 1,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[12],
    paddingVertical: spacing[12],
    paddingHorizontal: spacing[8],
    borderRadius: 8,
  },
  contactItemPressed: {
    backgroundColor: colors.bg[theme].subtle,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary[500],
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    ...typographyVariants.paragraphSMedium,
    color: colors.text[theme].quaternary,
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.gray[200],
  },
  contactInfo: {
    flexDirection: 'column',
    gap: spacing[4],
    flex: 1,
  },
  contactName: {
    ...typographyVariants.paragraphSMedium,
    color: colors.text[theme].primary,
  },
  contactEmail: {
    ...typographyVariants.captionRegular,
    color: colors.text[theme].tertiary,
  },
  emptyText: {
    ...typographyVariants.paragraphSRegular,
    color: colors.text[theme].tertiary,
    textAlign: 'center',
    paddingVertical: spacing[24],
  },
})
}
