/**
 * ModalHeader component
 * Header section for modal dialogs with icon, title, description, and close button
 * Mapped from Figma Forsured Design System
 *
 * @example
 * ```tsx
 * import { ModalHeader } from '@scaffald/ui'
 *
 * // Left-aligned header
 * <ModalHeader
 *   title="Modal Title"
 *   description="Description text goes here"
 *   icon={<IconComponent />}
 *   onClose={handleClose}
 * />
 *
 * // Center-aligned header
 * <ModalHeader
 *   title="Modal Title"
 *   description="Description text goes here"
 *   orientation="center"
 *   icon={<IconComponent />}
 * />
 * ```
 */

import { View, Text, Pressable } from 'react-native'
import { X } from 'lucide-react-native'
import type { ModalHeaderProps } from './ModalHeader.types'
import { getModalHeaderStyles } from './ModalHeader.styles'
import { useThemeContext } from '../../theme'
import { useModalContext } from './ModalContext'
import { useDialogTitleId } from '../../accessibility/useDialogName'
import { hitTargetProps } from '../../accessibility/hitTarget'
import { spacing } from '../../tokens/spacing'
import { getStateTransition, getSurfaceHoverFill } from '../Card/surface'

export function ModalHeader({
  title,
  description,
  orientation = 'left',
  icon,
  showCloseButton = true,
  onClose,
  style,
  titleStyle,
  descriptionStyle,
  iconStyle,
  closeButtonStyle,
}: ModalHeaderProps) {
  const { theme, tokens } = useThemeContext()
  const styles = getModalHeaderStyles(orientation, theme, tokens)
  // Inside a Modal the X closes it even when the caller forgot `onClose` —
  // a drawn close button that does nothing left a phone user with no way out.
  const modal = useModalContext()
  const titleId = useDialogTitleId(
    modal?.titleId && modal.registerTitle
      ? { titleId: modal.titleId, registerTitle: modal.registerTitle }
      : null,
    !!title
  )
  const handleClose = onClose ?? modal?.close

  return (
    <View style={[styles.container, style]}>
      {/* Icon */}
      {icon && (
        <View style={[styles.iconContainer, iconStyle]}>{icon}</View>
      )}

      {/* Text Content */}
      {(title || description) && (
        <View style={styles.textContainer}>
          {title && (
            <Text
              style={[styles.title, titleStyle]}
              nativeID={titleId}
              accessibilityRole="header"
            >
              {title}
            </Text>
          )}
          {description && (
            <Text style={[styles.description, descriptionStyle]}>
              {description}
            </Text>
          )}
        </View>
      )}

      {/* Close Button */}
      {showCloseButton && (
        <Pressable
          style={(state) => {
            const { pressed, hovered } = state as typeof state & { hovered?: boolean }
            return [
              styles.closeButton,
              getStateTransition(),
              (hovered || pressed) && { backgroundColor: getSurfaceHoverFill(theme, tokens) },
              closeButtonStyle,
            ]
          }}
          onPress={handleClose}
          {...hitTargetProps(spacing[32], spacing[32])}
          accessibilityRole="button"
          accessibilityLabel="Close modal"
        >
          <X size={18} color={styles.closeIconColor} strokeWidth={2} />
        </Pressable>
      )}
    </View>
  )
}
