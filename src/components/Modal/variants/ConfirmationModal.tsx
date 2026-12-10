/**
 * ConfirmationModal component
 * Simple confirmation modal with success icon and message
 * Variant of ModalContent for confirmation dialogs
 *
 * @example
 * ```tsx
 * import { ConfirmationModal } from '@scaffald/ui'
 *
 * <ConfirmationModal
 *   message="Your changes have been saved."
 *   icon={<CheckCircleIcon />}
 * />
 * ```
 */

import { useMemo } from 'react'
import { View, Text, StyleSheet, Platform, type ViewStyle, type TextStyle } from 'react-native'
import { CheckCircle } from 'lucide-react-native'
import type { ConfirmationModalProps } from './ConfirmationModal.types'
import { useThemeContext } from '../../../theme'
import type { Theme } from '../../../theme/createTheme'
import type { ResolvedThemeMode } from '../../../tokens/colors'
import { spacing } from '../../../tokens/spacing'
import { borderWidth } from '../../../tokens/borders'

export function ConfirmationModal({
  message,
  icon,
  style,
  iconStyle,
  messageStyle,
}: ConfirmationModalProps) {
  const { theme, tokens } = useThemeContext()

  // Default icon: CheckCircle with success color
  const defaultIcon =
    icon || (
      <CheckCircle size={24} color={tokens.colors.success[500]} fill={tokens.colors.success[500]} />
    )

  const iconContainerStyle = useMemo(() => getIconContainerStyle(theme, tokens), [theme, tokens])
  const messageTextStyle = useMemo(() => getMessageStyle(theme, tokens), [theme, tokens])

  return (
    <View style={[localStyles.container, style]}>
      {/* Icon with gradient background */}
      <View style={[iconContainerStyle, iconStyle]}>
        {defaultIcon}
      </View>

      {/* Message text */}
      {message && (
        <Text style={[messageTextStyle, messageStyle]}>
          {message}
        </Text>
      )}
    </View>
  )
}

function getIconContainerStyle(_theme: ResolvedThemeMode, tokens: Theme): ViewStyle {
  return {
    width: spacing[48],
    height: spacing[48],
    borderRadius: tokens.borderRadius.max, // Fully rounded
    borderWidth: borderWidth.thin,
    borderColor: tokens.colors.success[100],
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: tokens.colors.success[50],
    // Shadow for icon container (double border effect via shadow)
    ...(Platform.OS === 'web'
      ? {
          boxShadow: `0 0 0 2px ${tokens.colors.white}, 0 0 0 3px ${tokens.colors.success[100]}`,
        }
      : {
          shadowColor: tokens.colors.success[100],
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.3,
          shadowRadius: 3,
          elevation: 2,
        }),
  }
}

function getMessageStyle(theme: ResolvedThemeMode, tokens: Theme): TextStyle {
  return {
    fontFamily: tokens.typography.paragraphLMedium.fontFamily,
    fontSize: tokens.typography.paragraphLMedium.fontSize,
    fontWeight: tokens.typography.paragraphLMedium.fontWeight as TextStyle['fontWeight'],
    lineHeight: tokens.typography.paragraphLMedium.lineHeight,
    color: tokens.colors.text[theme].primary,
    textAlign: 'center',
  }
}

const localStyles = StyleSheet.create({
  container: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing[20],
    gap: spacing[12],
  },
})
