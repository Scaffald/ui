/**
 * ActionSheet component
 * iOS 26 glassmorphic action sheet with stacked pill buttons
 *
 * @example
 * ```tsx
 * import { ActionSheet } from '@scaffald/ui'
 *
 * <ActionSheet
 *   visible={showSheet}
 *   onClose={() => setShowSheet(false)}
 *   title="Delete Photo"
 *   description="This action cannot be undone."
 *   actions={[
 *     { label: 'Delete', onPress: handleDelete, destructive: true },
 *     { label: 'Save to Files', onPress: handleSave },
 *   ]}
 * />
 * ```
 */

import { useCallback, useId, useMemo, useRef, useEffect } from 'react'
import { maxFontSizeMultiplier } from '../../tokens/typography'
import {
  Modal,
  Pressable,
  Text,
  View,
  Animated,
  Dimensions,
  Platform,
} from 'react-native'
import type { ActionSheetProps } from './ActionSheet.types'
import { getActionSheetStyles } from './ActionSheet.styles'
import { useThemeContext } from '../../theme'
import { useReducedMotion } from '../../animation/useReducedMotion'
import { duration } from '../../tokens/animations'
import { useModalHostRef } from '../../accessibility/modalHost'
import { getDialogSurfaceProps } from '../../accessibility/dialogSurface'

/** Under reduced motion the sheet crossfades in place for this long instead of sliding. */
const REDUCED_MOTION_FADE = duration.faster

/**
 * The sheet is an overlay that cannot scroll, so its text stops growing
 * before it pushes the actions off the screen (Scaffald/SaaS#1580): the
 * title and description at the title ceiling, the action labels at the
 * control ceiling.
 */
const SHEET_TEXT_CEILING = maxFontSizeMultiplier.title

export function ActionSheet({
  visible,
  onClose,
  title,
  description,
  actions,
  cancelLabel = 'Cancel',
  accessibilityLabel,
  style,
}: ActionSheetProps) {
  const { theme, tokens } = useThemeContext()
  // The sheet is a dialog and says what it is (Scaffald/SaaS#1623): named by
  // `accessibilityLabel`, else by its visible title, else "Actions". It had no
  // dialog of its own, only react-native-web's unnamed wrapper.
  const baseId = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const titleId = `action-sheet-title-${baseId}`
  const descriptionId = `action-sheet-description-${baseId}`
  const hostRef = useModalHostRef()
  const dialogProps: Record<string, unknown> = {
    ...getDialogSurfaceProps(),
    ...(Platform.OS === 'web'
      ? {
          ...(accessibilityLabel
            ? { 'aria-label': accessibilityLabel }
            : title
              ? { 'aria-labelledby': titleId }
              : { 'aria-label': 'Actions' }),
          ...(description ? { 'aria-describedby': descriptionId } : null),
        }
      : accessibilityLabel
        ? { accessibilityLabel }
        : null),
  }
  const styles = useMemo(() => getActionSheetStyles(theme, tokens), [theme, tokens])
  const slideAnim = useRef(new Animated.Value(0)).current
  const fadeAnim = useRef(new Animated.Value(0)).current
  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    if (prefersReducedMotion) {
      // No slide and no spring: the sheet stays in place and fades with the
      // overlay, so opening and closing are still seen.
      slideAnim.stopAnimation()
      slideAnim.setValue(1)
      Animated.timing(fadeAnim, {
        toValue: visible ? 1 : 0,
        duration: REDUCED_MOTION_FADE,
        useNativeDriver: Platform.OS !== 'web',
      }).start()
      return
    }
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.spring(slideAnim, {
          toValue: 1,
          damping: 25,
          stiffness: 300,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]).start()
    } else {
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 0, duration: 200, useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(slideAnim, { toValue: 0, duration: 200, useNativeDriver: Platform.OS !== 'web' }),
      ]).start()
    }
  }, [visible, fadeAnim, slideAnim, prefersReducedMotion])

  const handleActionPress = useCallback(
    (onPress: () => void) => {
      onPress()
      onClose()
    },
    [onClose]
  )

  const screenHeight = Dimensions.get('window').height

  return (
    <Modal
      ref={hostRef}
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
        {/* Backdrop press to close */}
        <Pressable
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close action sheet"
        />

        {/* Action Sheet Content */}
        <Animated.View
          style={[
            styles.container,
            {
              transform: [
                {
                  translateY: slideAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [screenHeight * 0.5, 0],
                  }),
                },
              ],
            },
            style,
          ]}
          {...dialogProps}
        >
          {/* Title and Description */}
          {(title || description) && (
            <View style={styles.titleArea}>
              {title && (
                <Text
                  nativeID={titleId}
                  accessibilityRole="header"
                  style={styles.titleText}
                  maxFontSizeMultiplier={SHEET_TEXT_CEILING}
                >
                  {title}
                </Text>
              )}
              {description && (
                <Text
                  nativeID={descriptionId}
                  style={styles.descriptionText}
                  maxFontSizeMultiplier={SHEET_TEXT_CEILING}
                >
                  {description}
                </Text>
              )}
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.buttonsContainer}>
            {actions.map((action, index) => (
              <Pressable
                key={index}
                style={({ pressed }) => [
                  styles.actionButton,
                  pressed && !action.disabled && styles.actionButtonPressed,
                ]}
                onPress={() =>
                  !action.disabled && handleActionPress(action.onPress)
                }
                disabled={action.disabled}
                accessibilityRole="button"
                accessibilityLabel={action.label}
              >
                <Text
                  maxFontSizeMultiplier={maxFontSizeMultiplier.control}
                  style={
                    action.disabled
                      ? styles.disabledText
                      : action.destructive
                        ? styles.destructiveText
                        : styles.actionText
                  }
                >
                  {action.label}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Cancel Button */}
          {cancelLabel !== null && (
            <Pressable
              style={({ pressed }) => [
                styles.cancelButton,
                pressed && styles.actionButtonPressed,
              ]}
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel={cancelLabel}
            >
              <Text style={styles.cancelText} maxFontSizeMultiplier={maxFontSizeMultiplier.control}>
                {cancelLabel}
              </Text>
            </Pressable>
          )}
        </Animated.View>
      </Animated.View>
    </Modal>
  )
}

ActionSheet.displayName = 'ActionSheet'
