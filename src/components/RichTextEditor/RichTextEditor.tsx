/**
 * RichTextEditor – minimal plain-text editor by default.
 * No TipTap dependency. For full rich text, render a TipTap editor as children.
 */

import { useState } from 'react'
import { View, TextInput, Text, Platform, type TextStyle } from 'react-native'
import type { RichTextEditorProps } from './RichTextEditor.types'
import { useThemeContext } from '../../theme'
import { spacing } from '../../tokens/spacing'
import { FieldError } from '../FieldError'
import { useFormFieldA11y } from '../Form/fieldContext'
import {
  fieldStackGap,
  getFieldBoxStyle,
  getFieldHelperStyle,
  getFieldPalette,
  getFieldTextStyle,
} from '../Input/field'
import { usePhoneInputText } from '../Input/usePhoneInputText'

const DEFAULT_MIN_HEIGHT = 120

export function RichTextEditor({
  value = '',
  onChange,
  placeholder,
  accessibilityLabel,
  disabled = false,
  readOnly = false,
  minHeight = DEFAULT_MIN_HEIGHT,
  error,
  errorMessage,
  showCharacterCount = false,
  maxLength,
  style,
  children,
}: RichTextEditorProps) {
  const { theme, tokens } = useThemeContext()
  const phoneInputText = usePhoneInputText()
  const [focused, setFocused] = useState(false)
  const [hovered, setHovered] = useState(false)
  // Inside a FormField, name the editor from the field's label (#1556).
  const field = useFormFieldA11y()
  if (children != null) {
    return <View style={style}>{children}</View>
  }

  const displayError = typeof error === 'string' ? error : errorMessage
  const hasError = !!displayError || error === true
  const count = value.length
  const palette = getFieldPalette(theme, tokens)

  // The plain-text fallback wears the field anatomy (see Input/field.ts):
  // same surface, border, hover step and focus ring as a TextArea.
  const box = getFieldBoxStyle(
    theme,
    'md',
    { focused, hovered, error: hasError, disabled },
    { multiline: true },
    tokens
  )

  return (
    <View style={[{ gap: fieldStackGap }, style]}>
      <View
        style={[box, { minHeight, paddingVertical: spacing[10] }]}
        {...(Platform.OS === 'web' && !disabled
          ? ({
              onMouseEnter: () => setHovered(true),
              onMouseLeave: () => setHovered(false),
            } as object)
          : {})}
      >
        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={palette.placeholder}
          editable={!disabled && !readOnly}
          multiline
          maxLength={maxLength}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          accessibilityLabel={accessibilityLabel ?? field.label ?? placeholder}
          aria-labelledby={Platform.OS === 'web' && !accessibilityLabel ? field.labelId : undefined}
          aria-describedby={field.descriptionId}
          aria-invalid={hasError || undefined}
          style={[
            getFieldTextStyle(theme, 'md', { disabled }, tokens),
            phoneInputText,
            {
              flex: 1,
              alignSelf: 'stretch',
              minHeight: minHeight - spacing[20] - 2,
              padding: 0,
              textAlignVertical: 'top',
            },
            Platform.OS === 'web' && ({ outlineStyle: 'none' } as unknown as TextStyle),
          ]}
        />
      </View>
      {(displayError || (showCharacterCount && maxLength != null)) && (
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing[12] }}>
          <View style={{ flex: 1 }}>{displayError ? <FieldError message={displayError} /> : null}</View>
          {showCharacterCount && maxLength != null && (
            <Text
              style={[
                getFieldHelperStyle(theme, undefined, tokens),
                count >= maxLength && { color: palette.error },
                Platform.OS === 'web' && ({ fontVariantNumeric: 'tabular-nums' } as TextStyle),
              ]}
            >
              {count} / {maxLength}
            </Text>
          )}
        </View>
      )}
    </View>
  )
}
