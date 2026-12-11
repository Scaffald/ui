/**
 * Input component
 * Fully-featured input component mapped from Figma Forsured Design System
 *
 * Can be used as a complete component or composed from sub-components for maximum flexibility.
 *
 * @example
 * ```tsx
 * import { Input } from '@scaffald/ui'
 *
 * // Basic input (complete component)
 * <Input
 *   label="Email"
 *   placeholder="Enter your email"
 *   value={email}
 *   onChangeText={setEmail}
 * />
 *
 * // Input with error
 * <Input
 *   label="Password"
 *   value={password}
 *   onChangeText={setPassword}
 *   error="Password must be at least 8 characters"
 *   required
 * />
 *
 * // Input with external addon
 * <Input
 *   label="Website"
 *   externalAddon="https://"
 *   placeholder="example.com"
 *   value={website}
 *   onChangeText={setWebsite}
 * />
 * ```
 *
 * @example Composable usage
 * ```tsx
 * import {
 *   InputLabel,
 *   InputExternalAddon,
 *   InputLeftSide,
 *   InputRightSide,
 *   InputHelperText
 * } from '@scaffald/ui'
 *
 * // Compose manually for maximum control
 * <View>
 *   <InputLabel required note="(optional)">Custom Label</InputLabel>
 *   <View style={{ flexDirection: 'row' }}>
 *     <InputExternalAddon>https://</InputExternalAddon>
 *     <View style={inputContainerStyle}>
 *       <InputLeftSide icon={MyIcon} />
 *       <TextInput {...props} />
 *       <InputRightSide icon={InfoIcon} />
 *     </View>
 *   </View>
 *   <InputHelperText error>Custom error message</InputHelperText>
 * </View>
 * ```
 */

import { useState, forwardRef, useCallback, useId, useRef } from 'react'
import { Animated, View, TextInput, Platform } from 'react-native'
import type { TextInputProps as RNTextInputProps, TextInput as TextInputType } from 'react-native'
import type { InputProps } from './Input.types'
import { getInputStyles } from './Input.styles'
import { memo } from 'react'
import { InputLabel } from './InputLabel'
import { InputHelperText } from './InputHelperText'
import { InputExternalAddon, InputLeftSide, InputRightSide } from './InputAddon'
import { KeyboardDoneAccessory, needsDoneAccessory } from './KeyboardDoneAccessory'

// Memoize InputLeftSide to prevent SVG icon re-renders during focus
// state changes, which causes iOS to drop the TextInput first responder.
const MemoizedInputLeftSide = memo(InputLeftSide)
import { PasswordStrength } from '../PasswordStrength/PasswordStrength'
import { spacing } from '../../tokens/spacing'
import { useThemeContext } from '../../theme'
import { useReducedMotion } from '../../animation/useReducedMotion'
import { duration } from '../../tokens/animations'
import { useStyles } from '../../hooks'
import { getFieldBorderColor, getFieldPalette } from './field'
import { usePhoneInputText } from './usePhoneInputText'
import { useFormFieldA11y } from '../Form/fieldContext'
import { useLabelFor } from '../Form/labelRegistry'

/**
 * The wrapper style `fullWidth` adds (exported for the layout test). No
 * `minWidth`, no `flexShrink: 0`: see the note where it is applied.
 */
export const FULL_WIDTH_STYLE = {
  width: '100%',
  maxWidth: '100%',
  alignSelf: 'stretch',
  flexGrow: 1,
} as const

export const Input = forwardRef<TextInputType, InputProps>(function Input(
  {
    label,
    required = false,
    helperText,
    error = false,
    errorMessage,
    showError = true,
    validateOnBlur = false,
    state: controlledState,
    type = 'classic',
    externalAddon,
    externalAddonEnd,
    size = 'md',
    note,
    iconStart: IconStart,
    iconEnd: IconEnd,
    iconEndOnPress,
    iconEndAccessibilityLabel,
    disabled = false,
    fullWidth = true,
    style,
    contentStyle,
    labelStyle,
    helperTextStyle,
    showPasswordStrength = false,
    passwordStrength = 'too-weak',
    passwordRequirements,
    doneAccessory = true,
    onFocus,
    onBlur,
    value,
    ...textInputProps
  },
  ref
) {
  // On iOS, avoid useState for focus — a React re-render that changes
  // parent View styles (border, shadow) during the focus transition
  // causes the native UITextField to resign first responder.
  // Instead, drive visual changes through Animated (no re-render).
  const [internalFocused, setInternalFocused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const focusAnim = useRef(new Animated.Value(0)).current
  // Reduced motion: the iOS focus border changes at once instead of easing.
  const prefersReducedMotion = useReducedMotion()
  const focusAnimDuration = prefersReducedMotion ? duration.instant : duration.faster
  const { theme, tokens } = useThemeContext()
  // 16px typed text under a phone browser, so iOS Safari does not zoom (#1540).
  const phoneInputText = usePhoneInputText()

  // Resolve error display
  const shouldShowError = showError && error

  // Determine actual state (controlled or derived)
  // On iOS, internalFocused is never set — focus visuals are Animated-driven
  const isFocused = controlledState === 'focused' || internalFocused
  const isError = error || controlledState === 'error'
  const isFilled = controlledState === 'filled' || (!!value && value.length > 0)

  let actualState: InputProps['state'] = controlledState
  if (!controlledState) {
    if (isError) {
      actualState = 'error'
    } else if (isFocused) {
      actualState = 'focused'
    } else if (hovered && !disabled) {
      actualState = 'hover'
    } else if (isFilled) {
      actualState = 'filled'
    } else {
      actualState = 'default'
    }
  }

  const hasExternalAddon = !!externalAddon
  const hasExternalAddonEnd = !!externalAddonEnd
  const multiline = !!textInputProps.multiline
  const styles = useStyles(getInputStyles, [
    actualState || 'default',
    type,
    disabled,
    hasExternalAddon,
    theme,
    size,
    multiline,
    hasExternalAddonEnd,
    isFocused && !disabled,
    !!isError,
    tokens,
  ] as const)

  // Ids that tie the label and the helper/error text to the field, so a screen
  // reader announces them with it and the DOM carries the relationship.
  const fieldId = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const labelId = `input-label-${fieldId}`
  // Inside a FormField that drew the label, name the input from it (#1556).
  const field = useFormFieldA11y()
  // A standalone `<Label htmlFor>` whose target is this field's `id` (#1485).
  const ownId = textInputProps.id ?? textInputProps.nativeID
  const labelFor = useLabelFor(typeof ownId === 'string' ? ownId : undefined)
  const helperId = `input-helper-${fieldId}`

  const handleFocus = useCallback((e: Parameters<NonNullable<RNTextInputProps['onFocus']>>[0]) => {
    if (!disabled) {
      onFocus?.(e)
      if (Platform.OS === 'ios') {
        // Animate border colour without triggering a React re-render.
        Animated.timing(focusAnim, {
          toValue: 1,
          duration: focusAnimDuration,
          useNativeDriver: false,
        }).start()
      } else {
        setInternalFocused(true)
      }
    }
  }, [disabled, onFocus, focusAnim, focusAnimDuration])

  const handleBlur = useCallback((e: Parameters<NonNullable<RNTextInputProps['onBlur']>>[0]) => {
    if (Platform.OS === 'ios') {
      Animated.timing(focusAnim, {
        toValue: 0,
        duration: focusAnimDuration,
        useNativeDriver: false,
      }).start()
    } else {
      setInternalFocused(false)
    }
    onBlur?.(e)
  }, [onBlur, focusAnim, focusAnimDuration])

  // iOS number and phone pads have no return key; give them a Done bar
  // (#1462). A caller's own inputAccessoryViewID wins.
  const doneAccessoryId = `input-done-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const showDoneAccessory =
    doneAccessory &&
    !textInputProps.inputAccessoryViewID &&
    needsDoneAccessory({
      platformOS: Platform.OS,
      keyboardType: textInputProps.keyboardType,
      inputMode: textInputProps.inputMode,
      multiline: textInputProps.multiline,
    })

  // On iOS, derive an animated border colour so focus feedback happens
  // without a React re-render (which drops first responder).
  const defaultBorderColor = getFieldBorderColor(theme, { error: isError, disabled }, tokens)
  const focusBorderColor = getFieldBorderColor(theme, { focused: true, error: isError, disabled }, tokens)

  const animatedBorderColor = Platform.OS === 'ios'
    ? focusAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [defaultBorderColor, focusBorderColor],
      })
    : undefined

  const animatedShadowOpacity = Platform.OS === 'ios'
    ? focusAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [type === 'classic' && !disabled && theme === 'light' ? 0.039 : 0, 0],
      })
    : undefined

  // Choose View vs Animated.View for the input container
  const InputContainerView = Platform.OS === 'ios' ? Animated.View : View

  const helperContent =
    shouldShowError && errorMessage ? errorMessage : helperText || ''
  const showHelper = !!(helperText || errorMessage) && !showPasswordStrength
  const ownDescription =
    showHelper || (showPasswordStrength && error && errorMessage) ? helperId : undefined
  // The field's own line, then whatever the caller points at: neither replaces
  // the other.
  const describedBy =
    [ownDescription ?? field.descriptionId, (textInputProps as { 'aria-describedby'?: string })['aria-describedby']]
      .filter(Boolean)
      .join(' ') || undefined

  // Hover is a web affordance: the border firms up one step under the pointer.
  const hoverProps =
    Platform.OS === 'web' && !disabled
      ? ({
          onMouseEnter: () => setHovered(true),
          onMouseLeave: () => setHovered(false),
        } as object)
      : {}

  return (
    <View
      style={[
        styles.container,
        // Fill the column, but as a width, not a floor. This used to add
        // `minWidth: '100%'` and `flexShrink: 0`, which undid what
        // `getInputStyles` documents: an Input beside a Button claimed the
        // whole row and pushed the button out, and `style={{ flex: 1 }}`
        // could not shrink it (Scaffald/SaaS#1491). `styles.container` keeps
        // `flexShrink: 1`, so the field gives way to a sibling in a row.
        fullWidth && FULL_WIDTH_STYLE,
        style,
      ]}
    >
      {/* Label */}
      {label && (
        <InputLabel
          type={shouldShowError ? 'error' : disabled ? 'disabled' : 'default'}
          required={required}
          note={note}
          labelStyle={labelStyle}
          nativeID={labelId}
        >
          {label}
        </InputLabel>
      )}

      {/* Input Container */}
      <View
        style={[
          {
            flexDirection: 'row',
            alignItems: 'stretch',
            width: '100%',
            minWidth: '100%',
            maxWidth: '100%',
            flexShrink: 0,
          },
          styles.addonGroup,
        ]}
        {...hoverProps}
      >
        {/* External Addon (Prefix) */}
        {hasExternalAddon && externalAddon && (
          <InputExternalAddon
            type={type}
            size={size}
            borderColor={
              (styles.input.borderColor as string | undefined) ||
              getFieldPalette(theme, tokens).border
            }
          >
            {externalAddon}
          </InputExternalAddon>
        )}

        {/* Main Input — Animated.View on iOS to avoid re-render on focus */}
        <InputContainerView
          style={[
            styles.input,
            !hasExternalAddon &&
              !hasExternalAddonEnd && {
                flex: 1,
                width: '100%',
                minWidth: '100%',
                maxWidth: '100%',
              },

            // iOS animated overrides — applied on top of static styles
            Platform.OS === 'ios' && animatedBorderColor != null && {
              borderColor: animatedBorderColor as unknown as string,
            },
            Platform.OS === 'ios' && animatedShadowOpacity != null && {
              shadowOpacity: animatedShadowOpacity as unknown as number,
            },
          ]}
        >
          {/* Left Side - Leading Icon or Text */}
          {IconStart && (
            <MemoizedInputLeftSide
              icon={IconStart}
              color={styles.iconColor}
              size={styles.iconSize}
              style={multiline ? { paddingTop: 3 } : undefined}
            />
          )}

          {/* Text Input */}
          <TextInput
            ref={ref}
            {...textInputProps}
            inputAccessoryViewID={
              showDoneAccessory ? doneAccessoryId : textInputProps.inputAccessoryViewID
            }
            value={value}
            editable={!disabled}
            accessibilityLabel={
              textInputProps.accessibilityLabel ?? label ?? field.label ?? labelFor?.text
            }
            aria-labelledby={
              Platform.OS === 'web'
                ? (textInputProps['aria-labelledby'] ??
                  (label
                    ? labelId
                    : textInputProps.accessibilityLabel
                      ? undefined
                      : (field.labelId ?? labelFor?.id)))
                : undefined
            }
            aria-describedby={describedBy}
            aria-invalid={isError || undefined}
            aria-required={required || undefined}
            aria-disabled={disabled || undefined}
            style={[
              styles.inputText,
              phoneInputText,
              // Remove default browser outline on web
              Platform.OS === 'web' && ({ outlineStyle: 'none' } as object),
              contentStyle,
            ]}
            placeholderTextColor={getFieldPalette(theme, tokens).placeholder}
            onFocus={handleFocus}
            onBlur={handleBlur}
          />

          {/* Right Side - Trailing Icon (pressable when iconEndOnPress provided) */}
          {IconEnd && (
            <InputRightSide
              icon={IconEnd}
              color={styles.iconColor}
              size={styles.iconSize}
              onPress={iconEndOnPress}
              accessibilityLabel={
                iconEndOnPress ? (iconEndAccessibilityLabel ?? 'Toggle visibility') : undefined
              }
            />
          )}
        </InputContainerView>

        {/* External Addon (Suffix) */}
        {hasExternalAddonEnd && externalAddonEnd && (
          <InputExternalAddon
            type={type}
            size={size}
            position="end"
            borderColor={
              (styles.input.borderColor as string | undefined) ||
              getFieldPalette(theme, tokens).border
            }
          >
            {externalAddonEnd}
          </InputExternalAddon>
        )}
      </View>

      {showDoneAccessory && <KeyboardDoneAccessory nativeID={doneAccessoryId} />}

      {/* Helper Text / Error Message */}
      {showHelper && (
        <InputHelperText
          type={shouldShowError ? 'error' : disabled ? 'disabled' : 'default'}
          showIcon={!!(shouldShowError && errorMessage)}
          textStyle={helperTextStyle}
          nativeID={helperId}
        >
          {helperContent}
        </InputHelperText>
      )}

      {/* Password Strength Indicator */}
      {showPasswordStrength && !shouldShowError && (
        <View style={{ marginTop: spacing[2] }}>
          {passwordRequirements && passwordRequirements.length > 0 ? (
            <PasswordStrength variant="checklist" requirements={passwordRequirements} />
          ) : (
            <PasswordStrength variant="bar" strength={passwordStrength} />
          )}
        </View>
      )}

      {/* Error message when password strength is shown */}
      {showPasswordStrength && error && errorMessage && (
        <InputHelperText type="error" showIcon textStyle={helperTextStyle} nativeID={helperId}>
          {errorMessage}
        </InputHelperText>
      )}
    </View>
  )
})

Input.displayName = 'Input'

// Export types
export type { InputProps, InputState, InputType } from './Input.types'
