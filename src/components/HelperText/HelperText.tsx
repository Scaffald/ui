/**
 * HelperText base component
 * Shared base component for helper/hint messages
 * Used by InputHelperText and HintMessage components
 *
 * @example
 * ```tsx
 * import { HelperText } from '@scaffald/ui'
 *
 * <HelperText type="error" showIcon>
 *   This field is required
 * </HelperText>
 * ```
 */

import React from 'react'
import { View, Text, Platform, type ViewStyle, type TextStyle } from 'react-native'
import { AlertCircle, AlertTriangle } from 'lucide-react-native'
import type { IconComponent } from '../types'
import { spacing } from '../../tokens/spacing'
import { colors } from '../../tokens/colors'
import { typography } from '../../tokens/typography'
import { InfoIcon } from '../Icon'
import { useThemeContext } from '../../theme'

export type HelperTextType = 'default' | 'error' | 'warning' | 'disabled'

export interface HelperTextProps {
  /**
   * Helper text content
   */
  children: string

  /**
   * Helper text type/state. `disabled` is accepted for a field that is
   * disabled and draws like `default`: the message keeps `text.tertiary`.
   * @default 'default'
   */
  type?: HelperTextType

  /**
   * Show icon before text
   * @default false
   */
  showIcon?: boolean

  /**
   * Icon component to display (overrides default InfoIcon)
   */
  icon?: IconComponent | React.ReactNode

  /**
   * Icon size in pixels
   * @default 16
   */
  iconSize?: number

  /**
   * Custom container style
   */
  style?: ViewStyle

  /**
   * Custom text style
   */
  textStyle?: TextStyle

  /**
   * Maximum number of lines for text (pass-through to Text component)
   */
  numberOfLines?: number

  /**
   * Id of the message, so a field can point `aria-describedby` at it
   */
  nativeID?: string
}

/**
 * HelperText base component
 * Provides consistent helper text rendering with type support
 */
export function HelperText({
  children,
  type = 'default',
  showIcon = false,
  icon,
  iconSize = 14,
  style,
  textStyle,
  numberOfLines,
  nativeID,
}: HelperTextProps) {
  const { theme } = useThemeContext()

  // Every colour reads the theme. Error and warning use the foreground role
  // colours, which are tuned per theme for contrast (error[500] on white,
  // error[300] on the dark ground) rather than one ramp step for both.
  //
  // `disabled` reads the same as `default`. The line under a locked field is
  // the one that says why it is locked, so it keeps `text.tertiary` and its
  // contrast; only the field and its label dim (Scaffald/SaaS#1539).
  const textColor = type === 'error' ? colors.fg[theme].error : colors.text[theme].tertiary

  const iconColor =
    type === 'error'
      ? colors.icon[theme].error
      : type === 'warning'
        ? colors.icon[theme].warning
        : colors.icon[theme].muted

  const lineHeight = typography.small.lineHeight as number

  const renderIcon = () => {
    if (!showIcon) return null

    // Icons sit in a box one line tall so they centre on the first line of
    // text, not on the whole (possibly wrapped) message.
    const box: ViewStyle = {
      height: lineHeight,
      justifyContent: 'center',
      flexShrink: 0,
    }

    if (icon && typeof icon !== 'function' && React.isValidElement(icon)) {
      return <View style={box}>{icon}</View>
    }

    const Comp: IconComponent =
      icon && typeof icon === 'function'
        ? (icon as IconComponent)
        : type === 'error'
          ? (AlertCircle as unknown as IconComponent)
          : type === 'warning'
            ? (AlertTriangle as unknown as IconComponent)
            : InfoIcon

    return (
      <View style={box}>
        <Comp size={iconSize} color={iconColor} />
      </View>
    )
  }

  const textStyleBase: TextStyle = {
    fontFamily: typography.small.fontFamily,
    fontSize: typography.small.fontSize,
    fontWeight: typography.small.fontWeight,
    lineHeight,
    letterSpacing: 0,
    color: textColor,
    flexShrink: 1,
  }

  return (
    <View
      style={[{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing[6] }, style]}
      // Errors are announced when they appear.
      {...(type === 'error'
        ? Platform.OS === 'web'
          ? ({ role: 'alert' } as object)
          : { accessibilityLiveRegion: 'polite' as const }
        : null)}
    >
      {renderIcon()}
      <Text style={[textStyleBase, textStyle]} numberOfLines={numberOfLines} nativeID={nativeID}>
        {children}
      </Text>
    </View>
  )
}
