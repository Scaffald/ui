/**
 * Alert component
 * iOS 26 glassmorphic modal alert with backward-compatible inline mode
 *
 * When `primaryAction`, `destructiveAction`, or `secondaryAction` props are provided
 * the alert renders as an iOS 26 modal overlay.  Otherwise the legacy inline style
 * is used for full backward compatibility.
 *
 * @example
 * ```tsx
 * import { Alert } from '@scaffald/ui'
 *
 * // iOS 26 modal alert with stacked buttons
 * <Alert
 *   visible={show}
 *   onClose={() => setShow(false)}
 *   title="Delete Photo"
 *   description="This action cannot be undone."
 *   destructiveAction={{ label: 'Delete', onPress: handleDelete }}
 *   secondaryAction={{ label: 'Cancel', onPress: () => setShow(false) }}
 * />
 *
 * // iOS 26 modal with text fields and side-by-side buttons
 * <Alert
 *   visible={show}
 *   onClose={() => setShow(false)}
 *   title="Sign In"
 *   textFields={[
 *     { value: email, placeholder: 'Email', onChangeText: setEmail },
 *     { value: password, placeholder: 'Password', onChangeText: setPassword, secureTextEntry: true },
 *   ]}
 *   primaryAction={{ label: 'Sign In', onPress: handleSignIn }}
 *   secondaryAction={{ label: 'Cancel', onPress: () => setShow(false) }}
 *   layout="side-by-side"
 * />
 *
 * // Legacy inline alert (backward compatible)
 * <Alert
 *   title="Information"
 *   description="This is an informational message"
 *   type="info"
 *   actions={[
 *     { label: 'Undo', onPress: () => console.log('Undo') },
 *     { label: 'View', onPress: () => console.log('View') },
 *   ]}
 * />
 * ```
 */

import { useId, useState, useMemo } from 'react'
import {
  View,
  Text,
  Pressable,
  Modal,
  TextInput,
  StyleSheet,
  Platform,
} from 'react-native'
import type { AlertProps, AlertAction } from './Alert.types'
import { useThemeContext } from '../../theme'
import type { Theme } from '../../theme/createTheme'
import { getAlertStyles } from './Alert.styles'
import {
  getBackgroundColor,
  getBorderColor,
  getTextColor,
  getIconColor,
  getCloseIconColor,
  getActionTextColor,
} from './Alert.utils'
import { spacing } from '../../tokens/spacing'
import { borderWidth } from '../../tokens/borders'
import { fontWeight, maxFontSizeMultiplier } from '../../tokens/typography'
import { useControlScale } from '../../hooks/useControlScale'
import { useLargeTextLayout } from '../../hooks/useLargeTextLayout'
import { getStateTransition } from '../Card/surface'
import { hitTargetProps } from '../../accessibility/hitTarget'
import { useModalHostRef } from '../../accessibility/modalHost'

// Import Lucide icons
import {
  CheckCircle,
  Info,
  AlertTriangle,
  XCircle,
  Sparkles,
  X,
} from 'lucide-react-native'

export function Alert(props: AlertProps) {
  const {
    primaryAction,
    destructiveAction,
    secondaryAction,
    textFields,
    layout,
  } = props

  // Determine whether to render as iOS 26 modal or legacy inline
  const isModal = !!(primaryAction || destructiveAction || secondaryAction || textFields)

  if (isModal) {
    return <AlertModal {...props} />
  }

  return <AlertInline {...props} />
}

// ─── iOS 26 Modal Alert ──────────────────────────────────────────────────────

function AlertModal({
  title,
  description,
  primaryAction,
  destructiveAction,
  secondaryAction,
  layout = 'stacked',
  textFields,
  visible,
  defaultVisible = true,
  onClose,
  dismissible = true,
  style,
  titleStyle,
  descriptionStyle,
}: AlertProps) {
  const [internalVisible, setInternalVisible] = useState(defaultVisible)
  const isControlled = visible !== undefined
  const isVisible = isControlled ? visible : internalVisible

  const { theme, tokens } = useThemeContext()
  const { colors } = tokens
  const controlScale = useControlScale()
  // Two buttons side by side in a 270pt alert have no room for scaled labels.
  const largeText = useLargeTextLayout()
  const sideBySide = layout === 'side-by-side' && !largeText
  const styles = useMemo(
    () => getAlertStyles(theme, controlScale, tokens),
    [theme, controlScale, tokens]
  )

  const handleClose = () => {
    if (!isControlled) setInternalVisible(false)
    onClose?.()
  }

  // Collect buttons in render order
  const buttons: { action: AlertAction; variant: 'primary' | 'destructive' | 'secondary' }[] = []
  const baseId = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const titleId = `alert-title-${baseId}`
  const descriptionId = `alert-description-${baseId}`
  const hostRef = useModalHostRef()

  if (sideBySide) {
    // Side-by-side: secondary on left, primary on right
    if (secondaryAction) buttons.push({ action: secondaryAction, variant: 'secondary' })
    if (primaryAction) buttons.push({ action: primaryAction, variant: 'primary' })
    if (destructiveAction) buttons.push({ action: destructiveAction, variant: 'destructive' })
  } else {
    // Stacked: primary first, then destructive, then secondary
    if (primaryAction) buttons.push({ action: primaryAction, variant: 'primary' })
    if (destructiveAction) buttons.push({ action: destructiveAction, variant: 'destructive' })
    if (secondaryAction) buttons.push({ action: secondaryAction, variant: 'secondary' })
  }

  return (
    <Modal
      ref={hostRef}
      visible={isVisible}
      transparent
      animationType="fade"
      onRequestClose={dismissible ? handleClose : undefined}
      statusBarTranslucent
    >
      <Pressable
        style={styles.overlay}
        onPress={dismissible ? handleClose : undefined}
        accessibilityRole="button"
        accessibilityLabel="Close alert"
      >
        <Pressable
          style={[styles.container, style]}
          onPress={(e) => e.stopPropagation()}
          accessibilityRole="alert"
          // On the web a modal alert is an alert dialog, named by its title and
          // described by its message; react-native-web's Modal wrapper is not
          // a dialog of its own (Scaffald/SaaS#1623).
          {...(Platform.OS === 'web' &&
            ({
              role: 'alertdialog',
              'aria-modal': 'true',
              'aria-labelledby': titleId,
              ...(description ? { 'aria-describedby': descriptionId } : null),
            } as object))}
        >
          {/* Title & Description */}
          <View style={styles.textArea}>
            <Text
              nativeID={titleId}
              style={[styles.title, titleStyle]}
              accessibilityRole="header"
              // A modal alert cannot scroll: its text stops at the title
              // ceiling, its button labels at the control ceiling (#1580).
              maxFontSizeMultiplier={maxFontSizeMultiplier.title}
            >
              {title}
            </Text>
            {description ? (
              <Text
                nativeID={descriptionId}
                style={[styles.description, descriptionStyle]}
                maxFontSizeMultiplier={maxFontSizeMultiplier.title}
              >
                {description}
              </Text>
            ) : null}
          </View>

          {/* Text Fields */}
          {textFields && textFields.length > 0 && (
            <View style={styles.textFieldsContainer}>
              {textFields.map((field, index) => (
                <View key={index}>
                  {index > 0 && <View style={styles.textFieldSeparator} />}
                  <TextInput
                    style={styles.textFieldInput}
                    maxFontSizeMultiplier={maxFontSizeMultiplier.control}
                    value={field.value}
                    placeholder={field.placeholder}
                    placeholderTextColor={colors.labels[theme].tertiary}
                    onChangeText={field.onChangeText}
                    secureTextEntry={field.secureTextEntry}
                    autoCapitalize="none"
                  />
                </View>
              ))}
            </View>
          )}

          {/* Buttons */}
          {buttons.length > 0 && (
            <View
              style={
                sideBySide
                  ? styles.buttonsSideBySide
                  : styles.buttonsStacked
              }
            >
              {buttons.map(({ action, variant }) => {
                const bgStyle =
                  variant === 'primary'
                    ? styles.buttonPrimary
                    : variant === 'destructive'
                      ? styles.buttonDestructive
                      : styles.buttonSecondary

                const textStyle =
                  variant === 'primary'
                    ? styles.buttonPrimaryText
                    : variant === 'destructive'
                      ? styles.buttonDestructiveText
                      : styles.buttonSecondaryText

                return (
                  <Pressable
                    key={action.label}
                    onPress={action.onPress}
                    accessibilityRole="button"
                    accessibilityLabel={action.label}
                    style={({ pressed }) => [
                      styles.buttonBase,
                      bgStyle,
                      sideBySide && styles.buttonSideBySideItem,
                      pressed && styles.buttonPressed,
                    ]}
                  >
                    <Text
                      style={[textStyle, action.style]}
                      maxFontSizeMultiplier={maxFontSizeMultiplier.control}
                    >
                      {action.label}
                    </Text>
                  </Pressable>
                )
              })}
            </View>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  )
}

// ─── Legacy Inline Alert (backward compatible) ───────────────────────────────

function AlertInline({
  title,
  type = 'info',
  variant = 'linear',
  description,
  actions = [],
  actionsPosition = 'bottom',
  visible,
  defaultVisible = true,
  onClose,
  dismissible = true,
  style,
  titleStyle,
  descriptionStyle,
}: AlertProps) {
  // Controlled/uncontrolled visibility state
  const [internalVisible, setInternalVisible] = useState(defaultVisible)
  const isControlled = visible !== undefined
  const isVisible = isControlled ? visible : internalVisible

  const { theme, tokens } = useThemeContext()
  const { colors, borderRadius } = tokens
  const themed = useMemo(() => inlineThemedStyles(tokens), [tokens])

  // Don't render if not visible
  if (!isVisible) {
    return null
  }

  // Limit actions to max 2
  const limitedActions = actions.slice(0, 2)

  // Warn if more than 2 actions provided
  if (actions.length > 2 && __DEV__) {
    console.warn(
      `Alert: Maximum 2 actions are supported. Provided ${actions.length} actions. Only the first 2 will be rendered.`
    )
  }

  // Handle close/dismiss
  const handleClose = () => {
    if (!isControlled) {
      setInternalVisible(false)
    }
    onClose?.()
  }

  // Outline icons at 20px: the glyph reads at a glance, and it sits on the
  // title's first line (lineHeight 22) with a 1px optical nudge.
  const renderIcon = () => {
    const iconColor = getIconColor(variant, type, theme, tokens)
    const props = { size: 20, color: iconColor, strokeWidth: 2 }

    switch (type) {
      case 'success':
        return <CheckCircle {...props} />
      case 'warning':
        return <AlertTriangle {...props} />
      case 'error':
        return <XCircle {...props} />
      case 'ai':
        return <Sparkles {...props} />
      default:
        return <Info {...props} />
    }
  }

  // Get colors for current variant
  const backgroundColor = getBackgroundColor(variant, type, theme, tokens)
  const borderColor = getBorderColor(variant, type, theme, tokens)
  const titleColor = getTextColor(variant, theme, 'title', tokens)
  const descriptionColor = getTextColor(variant, theme, 'description', tokens)
  const closeColor = getCloseIconColor(variant, theme, tokens)
  const actionColor = getActionTextColor(variant, type, theme, tokens)
  const accent = getIconColor(variant, type, theme, tokens)
  const hoverWash = variant === 'filled' ? 'rgba(255, 255, 255, 0.16)' : colors.bg[theme].muted
  // Errors and warnings interrupt; the rest wait their turn.
  const urgent = type === 'error' || type === 'warning'

  return (
    <View
      accessibilityRole={urgent ? 'alert' : undefined}
      accessibilityLiveRegion={urgent ? 'assertive' : 'polite'}
      {...(Platform.OS === 'web' ? ({ role: urgent ? 'alert' : 'status' } as Record<string, unknown>) : null)}
      style={[
        inlineStyles.container,
        {
          backgroundColor,
          borderColor,
          borderWidth: borderWidth.thin,
          borderRadius: borderRadius.l,
        },
        // Linear: a 3px rule in the tone down the leading edge.
        variant === 'linear' && {
          borderLeftWidth: borderWidth.thick,
          borderLeftColor: accent,
        },
        style,
      ]}
    >
      {/* Header row with icon, content, and close button */}
      <View style={inlineStyles.header}>
        {/* Icon */}
        <View style={inlineStyles.iconContainer}>{renderIcon()}</View>

        {/* Content area */}
        <View
          style={[
            inlineStyles.contentArea,
            actionsPosition === 'right' &&
              limitedActions.length > 0 &&
              inlineStyles.contentAreaWithRightActions,
          ]}
        >
          {/* Title and description */}
          <View style={inlineStyles.textContainer}>
            <Text
              style={[themed.title, { color: titleColor }, titleStyle]}
            >
              {title}
            </Text>
            {description && (
              <Text
                style={[
                  themed.description,
                  { color: descriptionColor },
                  descriptionStyle,
                ]}
              >
                {description}
              </Text>
            )}
          </View>

          {/* Actions - bottom position */}
          {actionsPosition === 'bottom' && limitedActions.length > 0 && (
            <View style={inlineStyles.actionsBottom}>
              {renderActions(limitedActions, actionColor)}
            </View>
          )}
        </View>

        {/* Actions - right position */}
        {actionsPosition === 'right' && limitedActions.length > 0 && (
          <View style={inlineStyles.actionsRight}>
            {renderActions(limitedActions, actionColor)}
          </View>
        )}

        {/* Close button */}
        {dismissible && (
          <Pressable
            onPress={handleClose}
            {...hitTargetProps(24, 24)}
            accessibilityRole="button"
            accessibilityLabel="Dismiss"
            style={(state) => {
              const { pressed, hovered } = state as typeof state & { hovered?: boolean }
              return [
                inlineStyles.closeButton,
                themed.closeButton,
                getStateTransition(),
                (hovered || pressed) && { backgroundColor: hoverWash },
              ]
            }}
          >
            <X size={16} color={closeColor} strokeWidth={2} />
          </Pressable>
        )}
      </View>
    </View>
  )

  // Render action buttons
  function renderActions(
    actionList: typeof limitedActions,
    color: string
  ) {
    return actionList.map((action) => (
      <Pressable
        key={action.label}
        onPress={action.onPress}
        accessibilityRole="button"
        accessibilityLabel={action.label}
        style={({ pressed }) => [
          inlineStyles.actionButton,
          themed.actionButton,
          pressed && inlineStyles.actionButtonPressed,
        ]}
      >
        {(state) => {
          const { hovered } = state as typeof state & { hovered?: boolean }
          return (
            <Text
              style={[
                themed.actionText,
                { color, textDecorationLine: hovered ? 'underline' : 'none' },
                action.style,
              ]}
            >
              {action.label}
            </Text>
          )
        }}
      </Pressable>
    ))
  }
}

const inlineStyles = StyleSheet.create({
  container: {
    paddingVertical: spacing[12],
    paddingLeft: spacing[16],
    paddingRight: spacing[12],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[12],
  },
  iconContainer: {
    // 20px icon on a 22px first line.
    paddingTop: 1,
  },
  contentArea: {
    flex: 1,
    gap: spacing[8],
  },
  contentAreaWithRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
    gap: spacing[2],
  },
  actionsBottom: {
    flexDirection: 'row',
    gap: spacing[16],
    alignItems: 'center',
  },
  actionsRight: {
    flexDirection: 'column',
    gap: spacing[4],
    alignItems: 'flex-end',
  },
  actionButton: {
    padding: 0,
  },
  actionButtonPressed: {
    opacity: 0.7,
  },
  closeButton: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    // Sit the 24px target on the 22px first line.
    marginTop: -1,
  },
})

/** The inline alert's parts a brand can change: typeface, type size and corners. */
function inlineThemedStyles(tokens: Theme) {
  const { fontSize, lineHeight, borderRadius } = tokens
  return StyleSheet.create({
    title: {
      ...tokens.font('body', fontWeight.semibold),
      fontSize: fontSize.md,
      lineHeight: lineHeight.md,
    },
    description: {
      ...tokens.font('body', fontWeight.regular),
      fontSize: fontSize.md,
      lineHeight: lineHeight.md,
    },
    actionButton: {
      borderRadius: borderRadius.s,
    },
    actionText: {
      ...tokens.font('body', fontWeight.semibold),
      fontSize: fontSize.md,
      lineHeight: lineHeight.md,
    },
    closeButton: {
      borderRadius: borderRadius.m,
    },
  })
}
