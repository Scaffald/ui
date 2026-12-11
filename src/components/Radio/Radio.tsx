/**
 * Radio component
 * Fully-featured radio button component mapped from Figma Forsured Design System
 *
 * @example
 * ```tsx
 * import { Radio } from '@scaffald/ui'
 *
 * // Basic radio
 * <Radio
 *   checked={isSelected}
 *   onChange={setIsSelected}
 *   label="Option 1"
 * />
 *
 * // Radio with helper text
 * <Radio
 *   checked={isSelected}
 *   onChange={setIsSelected}
 *   label="Subscribe to newsletter"
 *   helperText="We'll send you weekly updates"
 * />
 *
 * // Radio with optional indicator
 * <Radio
 *   checked={isSelected}
 *   onChange={setIsSelected}
 *   label="Email notifications"
 *   optional
 *   helperText="We will not spam you, promise!"
 * />
 * ```
 */

import { useId, useState } from 'react'
import { View } from 'react-native'
import { SelectionRoot } from '../Checkbox/SelectionRoot'
import type { RadioProps } from './Radio.types'
import { RadioIcon } from './RadioIcon'
import { useThemeContext } from '../../theme'
import { a11yState } from '../../accessibility/a11yState'
import {
  controlWebBase,
  focusRingStyle,
  selectionColors,
  useControlInteraction,
} from '../Button/interaction'
import { getRadioSizeConfig, staticStyles as styles } from './Radio.styles'
import {
  SelectionLabel,
  selectionGap,
  getSelectionLabelLineHeight,
} from '../Checkbox/SelectionLabel'

export function Radio({
  checked: checkedProp,
  onChange,
  size = 'md',
  color = 'primary',
  disabled = false,
  decorative = false,
  error = false,
  errorMessage,
  showError = true,
  label,
  helperText,
  optional = false,
  labelElement,
  value: _value,
  name: _name,
  style,
  contentStyle,
  labelStyle,
  helperTextStyle,
  accessibilityLabel,
}: RadioProps) {
  // Support both controlled and uncontrolled mode
  const [internalChecked, setInternalChecked] = useState(false)
  const isControlled = checkedProp !== undefined
  const checked = isControlled ? checkedProp : internalChecked

  // The name is the label alone, so the helper or error line is tied on as the
  // description; without it a screen reader never says why the box is wrong.
  const messageId = `selection-message-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`

  const { theme, tokens } = useThemeContext()
  const { isHovered, isFocusVisible, interactiveProps } = useControlInteraction(disabled)

  // Resolve error display
  const shouldShowError = showError && error
  const displayMessage = shouldShowError && errorMessage ? errorMessage : helperText

  const handlePress = () => {
    // A radio is cleared by choosing a sibling, never by pressing it again
    // (Scaffald/SaaS#1488).
    if (disabled || checked) return
    if (!isControlled) setInternalChecked(true)
    onChange?.(true)
  }

  const sizeConfig = getRadioSizeConfig(size)
  const circleOffset = Math.max(0, (getSelectionLabelLineHeight(size, tokens) - sizeConfig.size) / 2)

  return (
    <View style={[styles.container, style]}>
      <SelectionRoot
        decorative={decorative}
        onPress={handlePress}
        disabled={disabled}
        accessibilityRole="radio"
        accessibilityLabel={accessibilityLabel ?? (typeof label === 'string' ? label : undefined)}
        {...a11yState({ checked, disabled })}
        aria-describedby={displayMessage ? messageId : undefined}
        {...interactiveProps}
        style={[styles.pressable, { gap: selectionGap[size] }, controlWebBase(disabled)]}
      >
        {({ pressed }) => {
          const palette = selectionColors(theme, {
            on: checked,
            tone: color === 'gray' ? 'gray' : 'primary',
            error,
            disabled,
            hovered: isHovered,
            pressed: pressed && !disabled,
          }, tokens)
          return (
            <>
              <View style={{ paddingTop: label || labelElement ? circleOffset : 0 }}>
                <View
                  style={[
                    styles.radioCircle,
                    controlWebBase(disabled),
                    {
                      width: sizeConfig.size,
                      height: sizeConfig.size,
                      borderRadius: tokens.borderRadius.max,
                      borderColor: palette.border,
                      backgroundColor: palette.fill,
                    },
                    isFocusVisible && focusRingStyle(theme, undefined, tokens),
                    contentStyle,
                  ]}
                >
                  {checked && <RadioIcon size={sizeConfig.iconSize} color={palette.ink} />}
                </View>
              </View>

              <SelectionLabel
                theme={theme}
                size={size}
                disabled={disabled}
                label={label}
                labelElement={labelElement}
                optional={optional}
                message={displayMessage}
                messageId={messageId}
                messageType={disabled ? 'disabled' : shouldShowError ? 'error' : 'default'}
                labelStyle={labelStyle}
                helperTextStyle={helperTextStyle}
              />
            </>
          )
        }}
      </SelectionRoot>
    </View>
  )
}

export type { RadioProps, RadioSize, RadioColor, RadioState } from './Radio.types'
