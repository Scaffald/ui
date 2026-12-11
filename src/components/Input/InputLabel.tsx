/**
 * Input Label component
 * Composable label component for Input fields
 * Maps to Figma "_Label Base" component
 *
 * Can be used independently or as part of the Input component
 *
 * @example
 * ```tsx
 * import { InputLabel } from '@scaffald/ui'
 *
 * <InputLabel required note="(optional)" showIcon>
 *   Email Address
 * </InputLabel>
 *
 * <InputLabel type="error" required>
 *   Invalid Email
 * </InputLabel>
 * ```
 */

import { View, Text, type ViewStyle, type TextStyle } from 'react-native'
import type { IconComponent } from '../types'
import { spacing } from '../../tokens/spacing'
import { InfoIcon } from '../Icon'
import { useThemeContext } from '../../theme'
import { getFieldHelperStyle, getFieldLabelStyle, getFieldPalette } from './field'

export type InputLabelType = 'default' | 'error' | 'disabled'

export interface InputLabelProps {
  /**
   * Label text
   */
  children: string

  /**
   * Label type/state
   * @default 'default'
   */
  type?: InputLabelType

  /**
   * Show required asterisk
   * @default false
   */
  required?: boolean

  /**
   * Show helper note text next to label (e.g., "(optional)")
   */
  note?: string

  /**
   * Show info tooltip icon
   * @default false
   */
  showIcon?: boolean

  /**
   * Icon component (overrides default InfoIcon)
   */
  icon?: IconComponent

  /**
   * @deprecated Use `showIcon` instead
   */
  showInfo?: boolean

  /**
   * @deprecated Use `icon` instead
   */
  infoIcon?: IconComponent

  /**
   * Custom container style
   */
  style?: ViewStyle

  /**
   * Custom label text style
   */
  labelStyle?: TextStyle

  /**
   * Custom note text style
   */
  noteStyle?: TextStyle

  /**
   * Id of the label text, so a field can point `aria-labelledby` at it
   */
  nativeID?: string
}

export function InputLabel({
  children,
  type = 'default',
  required = false,
  note,
  showIcon: showIconProp,
  icon: IconComponent,
  showInfo: showInfoDeprecated,
  infoIcon: InfoIconDeprecated,
  style,
  labelStyle,
  noteStyle,
  nativeID,
}: InputLabelProps) {
  const { theme, tokens } = useThemeContext()
  const palette = getFieldPalette(theme, tokens)

  // Handle deprecated props with warnings
  const showIcon = showIconProp ?? showInfoDeprecated ?? false
  const Icon = IconComponent ?? InfoIconDeprecated

  if (showInfoDeprecated && __DEV__) {
    console.warn(
      'InputLabel: `showInfo` prop is deprecated. Use `showIcon` instead.',
    )
  }
  if (InfoIconDeprecated && __DEV__) {
    console.warn(
      'InputLabel: `infoIcon` prop is deprecated. Use `icon` instead.',
    )
  }

  const disabled = type === 'disabled'
  // The label stays its own colour in an error state: the border, the icon and
  // the message carry the error, and a red label as well is shouting.
  const labelTextStyle = getFieldLabelStyle(theme, disabled, tokens)
  const noteTextStyle: TextStyle = {
    ...getFieldHelperStyle(theme, disabled ? 'disabled' : 'default', tokens),
  }
  const iconColor = disabled ? palette.iconDisabled : palette.icon
  const iconSize = 14

  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: spacing[4] }, style]}>
      <Text style={[labelTextStyle, labelStyle]} nativeID={nativeID}>
        {children}
        {required && (
          <Text
            style={{ color: disabled ? palette.labelDisabled : palette.required }}
            accessibilityElementsHidden
            importantForAccessibility="no"
            aria-hidden
          >
            {' *'}
          </Text>
        )}
      </Text>
      {note && <Text style={[noteTextStyle, noteStyle]}>{note}</Text>}
      {showIcon && (
        <View style={{ width: iconSize, height: iconSize }}>
          {Icon ? (
            <Icon size={iconSize} color={iconColor} />
          ) : (
            <InfoIcon size={iconSize} color={iconColor} />
          )}
        </View>
      )}
    </View>
  )
}
