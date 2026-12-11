/**
 * Checkbox component
 * Fully-featured checkbox component mapped from Figma Forsured Design System
 *
 * @example
 * ```tsx
 * import { Checkbox } from '@scaffald/ui'
 *
 * // Basic checkbox
 * <Checkbox
 *   checked={isChecked}
 *   onChange={setIsChecked}
 *   label="Accept terms and conditions"
 * />
 *
 * // Indeterminate checkbox (e.g., "Select all")
 * <Checkbox
 *   indeterminate={someSelected}
 *   checked={allSelected}
 *   onChange={handleSelectAll}
 *   label="Select all"
 * />
 *
 * // Checkbox with error state
 * <Checkbox
 *   checked={agreed}
 *   onChange={setAgreed}
 *   error={!agreed}
 *   label="You must accept to continue"
 * />
 * ```
 */

import { useId, useState } from 'react'
import { View } from 'react-native'
import { SelectionRoot } from './SelectionRoot'
import type { CheckboxProps } from './Checkbox.types'
import { CheckIcon } from './CheckIcon'
import { MinusIcon } from './MinusIcon'
import { useThemeContext } from '../../theme'
import { a11yState } from '../../accessibility/a11yState'
import {
  controlWebBase,
  focusRingStyle,
  selectionColors,
  useControlInteraction,
} from '../Button/interaction'
import { getCheckboxSizeConfig, staticStyles as styles } from './Checkbox.styles'
import { SelectionLabel, selectionGap, getSelectionLabelLineHeight } from './SelectionLabel'

export function Checkbox({
  checked: checkedProp,
  indeterminate = false,
  onChange,
  size = 'md',
  color = 'primary',
  disabled = false,
  decorative = false,
  accessibilityLabel,
  testID,
  error = false,
  errorMessage,
  showError = true,
  label,
  helperText,
  optional = false,
  labelElement,
  style,
  contentStyle,
  labelStyle,
  helperTextStyle,
}: CheckboxProps) {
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
    if (disabled) return
    const newValue = !checked
    if (!isControlled) setInternalChecked(newValue)
    onChange?.(newValue)
  }

  const isOn = checked || indeterminate
  const sizeConfig = getCheckboxSizeConfig(size, tokens)
  // Centre the box on the label's first line, whatever the label's size.
  const boxOffset = Math.max(0, (getSelectionLabelLineHeight(size, tokens) - sizeConfig.size) / 2)

  return (
    <View style={[styles.container, style]}>
      <SelectionRoot
        decorative={decorative}
        onPress={handlePress}
        disabled={disabled}
        testID={testID}
        accessibilityRole="checkbox"
        accessibilityLabel={accessibilityLabel ?? (typeof label === 'string' ? label : undefined)}
        {...a11yState({ checked: indeterminate ? 'mixed' : checked, disabled })}
        aria-describedby={displayMessage ? messageId : undefined}
        {...interactiveProps}
        style={[styles.pressable, { gap: selectionGap[size] }, controlWebBase(disabled)]}
      >
        {({ pressed }) => {
          const palette = selectionColors(theme, {
            on: isOn,
            tone: color === 'gray' ? 'gray' : 'primary',
            error,
            disabled,
            hovered: isHovered,
            pressed: pressed && !disabled,
          }, tokens)
          return (
            <>
              <View style={{ paddingTop: label || labelElement ? boxOffset : 0 }}>
                <View
                  style={[
                    styles.checkboxBox,
                    controlWebBase(disabled),
                    {
                      width: sizeConfig.size,
                      height: sizeConfig.size,
                      borderRadius: sizeConfig.borderRadius,
                      borderColor: palette.border,
                      backgroundColor: palette.fill,
                    },
                    isFocusVisible && focusRingStyle(theme, undefined, tokens),
                    contentStyle,
                  ]}
                >
                  {indeterminate ? (
                    <MinusIcon size={sizeConfig.iconSize} color={palette.ink} />
                  ) : checked ? (
                    <CheckIcon size={sizeConfig.iconSize} color={palette.ink} />
                  ) : null}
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

export type { CheckboxProps, CheckboxSize, CheckboxColor, CheckboxState } from './Checkbox.types'
