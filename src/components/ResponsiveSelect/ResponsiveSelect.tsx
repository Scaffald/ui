/**
 * ResponsiveSelect – select that is dropdown on desktop, sheet on mobile
 */

import { useId, useState } from 'react'
import { ChevronDown, Check } from 'lucide-react-native'
import type { ViewStyle } from 'react-native'
import { Platform, Pressable, Text, View } from 'react-native'
import { useWindowDimensions } from '../../hooks/useWindowDimensions'
import { useThemeContext } from '../../theme'
import { breakpoints } from '../../tokens/breakpoints'
import { Dropdown, DropdownItem } from '../Dropdown'
import { InputLabel } from '../Input/InputLabel'
import { HelperText } from '../HelperText'
import { FieldError } from '../FieldError'
import { spacing } from '../../tokens/spacing'
import { colors } from '../../tokens/colors'
import { borderRadius } from '../../tokens/borders'
import {
  fieldSizes,
  fieldStackGap,
  getFieldBoxStyle,
  getFieldPalette,
  getFieldTextStyle,
} from '../Input/field'
import { typography } from '../../tokens/typography'
import { AdaptiveSelectSheet } from './AdaptiveSelectSheet'
import type { ResponsiveSelectProps, ResponsiveSelectOption } from './ResponsiveSelect.types'

const MOBILE_BREAKPOINT = breakpoints.sm // 800px

export function ResponsiveSelect({
  value,
  onValueChange,
  placeholder = 'Select an option',
  options,
  label,
  error,
  disabled = false,
  size = 'md',
  sheetTitle,
  showIndicator = true,
  triggerStyle,
  triggerTextStyle,
  testID,
  required = false,
  helperText,
}: ResponsiveSelectProps) {
  const { width } = useWindowDimensions()
  const { theme } = useThemeContext()
  const isMobile = width < MOBILE_BREAKPOINT
  const [isOpen, setIsOpen] = useState(false)
  const palette = getFieldPalette(theme)
  const hasError = !!error
  const labelId = `select-label-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`

  const selectedOption = options.find((opt) => opt.value === value)
  const displayValue = selectedOption?.triggerLabel ?? selectedOption?.label ?? placeholder
  const isPlaceholder = !selectedOption

  const handleSelect = (optionValue: string) => {
    onValueChange(optionValue)
    setIsOpen(false)
  }

  // Label, control, then helper or error — the same anatomy and spacing as
  // Input, so a select dropped into a form column lines up with the fields.
  const labelNode = label ? (
    <InputLabel type={disabled ? 'disabled' : 'default'} required={required} nativeID={labelId}>
      {label}
    </InputLabel>
  ) : null
  const footer = hasError ? (
    <FieldError message={error} />
  ) : helperText ? (
    <HelperText type={disabled ? 'disabled' : 'default'}>{helperText}</HelperText>
  ) : null

  if (isMobile) {
    return (
      <View style={{ gap: fieldStackGap }}>
        {labelNode}
        <Pressable
          testID={testID}
          disabled={disabled}
          onPress={() => !disabled && setIsOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={label ? `${label}: ${displayValue}` : displayValue}
          accessibilityState={{ disabled, expanded: isOpen }}
          aria-haspopup="listbox"
          aria-invalid={hasError || undefined}
          style={(state) => {
            const { pressed, focused } = state as { pressed: boolean; focused?: boolean }
            return [
              getFieldBoxStyle(theme, size, {
                hovered: pressed,
                focused: focused || isOpen,
                error: hasError,
                disabled,
              }),
              // No `width: '100%'`: the column already stretches the trigger, and
              // in a content-sized wrapper native resolves 100% against the
              // whole row, which pushed the phone number input off the screen
              // (Scaffald/SaaS#1681).
              { justifyContent: 'space-between' },
              Platform.OS === 'web' && ({ outlineStyle: 'none' } as unknown as ViewStyle),
              triggerStyle,
            ]
          }}
        >
          <Text
            style={[
              getFieldTextStyle(theme, size, { disabled, placeholder: isPlaceholder }),
              { flexShrink: 1 },
              triggerTextStyle,
            ]}
            numberOfLines={1}
          >
            {displayValue}
          </Text>
          <ChevronDown
            size={fieldSizes[size].iconSize}
            color={disabled ? palette.iconDisabled : palette.icon}
          />
        </Pressable>
        <AdaptiveSelectSheet
          visible={isOpen}
          onClose={() => setIsOpen(false)}
          title={sheetTitle ?? label ?? placeholder}
          height="half"
        >
          <View style={{ gap: spacing[2], padding: spacing[4] }} accessibilityRole="list">
            {options.map((opt: ResponsiveSelectOption) => {
              const isSelected = value === opt.value
              return (
                <Pressable
                  key={opt.value}
                  disabled={opt.disabled}
                  onPress={() => handleSelect(opt.value)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected, disabled: opt.disabled }}
                  style={({ pressed }) => [
                    {
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: spacing[12],
                      minHeight: 44,
                      paddingVertical: spacing[10],
                      paddingHorizontal: spacing[12],
                      borderRadius: borderRadius.l,
                      backgroundColor: isSelected ? colors.bg[theme].selected : 'transparent',
                    },
                    pressed && !opt.disabled && !isSelected && { backgroundColor: colors.bg[theme].muted },
                  ]}
                >
                  <Text
                    style={{
                      flex: 1,
                      fontFamily: typography.body.fontFamily,
                      fontSize: typography.large.fontSize,
                      lineHeight: typography.large.lineHeight,
                      color: opt.disabled
                        ? colors.text[theme].disabled
                        : isSelected
                          ? colors.text[theme].emphasis
                          : colors.text[theme].primary,
                      fontWeight: isSelected ? '600' : '400',
                    }}
                    numberOfLines={1}
                  >
                    {opt.label}
                  </Text>
                  {showIndicator && isSelected && (
                    <Check size={18} strokeWidth={2.25} color={colors.fg[theme].selected} />
                  )}
                </Pressable>
              )
            })}
          </View>
        </AdaptiveSelectSheet>
        {footer}
      </View>
    )
  }

  // A select is a field, not a button: Dropdown's `field` variant draws the
  // trigger with Input's own box (height, radius, surface, border, focus ring)
  // and a left-aligned value, and leaves the filled pill to menu buttons.
  return (
    <View style={{ gap: fieldStackGap }}>
      {labelNode}
      <Dropdown
        open={isOpen}
        onOpenChange={setIsOpen}
        trigger={displayValue}
        disabled={disabled}
        position="bottom-left"
        variant="field"
        // A select's list is a listbox of options, not a menu of actions.
        menuRole="listbox"
        size={size}
        error={hasError}
        placeholder={isPlaceholder}
        accessibilityLabel={label ? `${label}: ${displayValue}` : undefined}
        triggerStyle={triggerStyle}
        triggerTextStyle={triggerTextStyle}
        testID={testID}
      >
        {options.map((opt) => (
          <DropdownItem
            key={opt.value}
            onPress={() => handleSelect(opt.value)}
            selected={showIndicator ? value === opt.value : false}
            disabled={opt.disabled}
            testID={testID ? `${testID}-option-${opt.value}` : undefined}
          >
            {opt.label}
          </DropdownItem>
        ))}
      </Dropdown>
      {footer}
    </View>
  )
}
