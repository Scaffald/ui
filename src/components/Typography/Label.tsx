/**
 * Label component
 *
 * Form field label with accessibility support.
 * Provides proper semantics for form fields.
 */

import { useMemo } from 'react'
import { Text, Platform, type TextStyle } from 'react-native'
import type { LabelProps, TextWeight } from './Typography.types'
import {
  fontSize,
  lineHeight,
  letterSpacing,
  fontWeight as fontWeightTokens,
} from '../../tokens/typography'
import { useThemeContext } from '../../theme'
import { getFontFamily, resolveTypographyColor } from './Typography.styles'
import { labelIdFor, useRegisterLabel } from '../Form/labelRegistry'

/**
 * Get typography values for label size
 */
const getLabelStyle = (
  size: 'sm' | 'md' | 'lg' = 'md',
  weight: TextWeight = 'medium'
): TextStyle => {
  const sizes = {
    sm: fontSize.xs,
    md: fontSize.sm,
    lg: fontSize.md,
  }

  const lineHeights = {
    sm: lineHeight.xs,
    md: lineHeight.sm,
    lg: lineHeight.md,
  }

  return {
    fontFamily: getFontFamily(weight),
    fontSize: sizes[size],
    fontWeight: fontWeightTokens[weight],
    lineHeight: lineHeights[size],
    letterSpacing: letterSpacing.normal,
  }
}

/** The label's text when it is plain text: what a native field announces. */
function plainText(children: unknown): string | undefined {
  if (typeof children === 'string') return children
  if (typeof children === 'number') return String(children)
  if (Array.isArray(children) && children.every((c) => typeof c === 'string' || typeof c === 'number')) {
    return children.join('')
  }
  return undefined
}

/**
 * Label component
 *
 * `htmlFor` names the field this label is for: give the field the same `id`
 * and it is named by this label (`aria-labelledby` on web, the label's text as
 * `accessibilityLabel` on native). The label's own id is `${htmlFor}-label`.
 *
 * @example
 * // A label and its field
 * <Label htmlFor="email">Email Address</Label>
 * <Input id="email" value={email} onChangeText={setEmail} />
 *
 * @example
 * // Basic form label
 * <Label htmlFor="email">Email Address</Label>
 *
 * // Required field label
 * <Label htmlFor="name" required>Full Name</Label>
 *
 * // Disabled label
 * <Label htmlFor="disabled-field" disabled>Unavailable Field</Label>
 */
export function Label({
  htmlFor,
  size = 'md',
  weight = 'medium',
  required,
  disabled,
  color,
  align,
  style,
  children,
  ...textProps
}: LabelProps) {
  const { theme } = useThemeContext()
  const computedStyle = useMemo<TextStyle>(() => {
    const baseStyle = getLabelStyle(size, weight)

    return {
      ...baseStyle,
      color: resolveTypographyColor(disabled ? 'disabled' : color, theme),
      textAlign: align,
    }
  }, [size, weight, color, disabled, align, theme])

  // The asterisk follows the theme (it was a fixed error[500], 3.77:1 on the
  // dark page) and is hidden from assistive tech: "star" is noise. The field
  // itself should carry aria-required.
  const requiredColor = disabled
    ? resolveTypographyColor('disabled', theme)
    : resolveTypographyColor('error', theme)

  // The label has its own id, never the field's: `htmlFor="email"` used to be
  // stamped on the label itself, so the label and the `id="email"` field shared
  // an id and nothing was associated (Scaffald/SaaS#1485). The field with that
  // id finds this label through the registry and names itself from it.
  const labelId = textProps.nativeID ?? textProps.id ?? (htmlFor ? labelIdFor(htmlFor) : undefined)
  useRegisterLabel(htmlFor, labelId, plainText(children))

  // Add accessibilityRole for screen readers on web.
  const webProps = Platform.OS === 'web' ? { accessibilityRole: 'text' as const } : {}

  return (
    <Text style={[computedStyle, style]} {...webProps} {...textProps} id={undefined} nativeID={labelId}>
      {children}
      {required && (
        <Text style={{ color: requiredColor }} aria-hidden>
          {' *'}
        </Text>
      )}
    </Text>
  )
}
