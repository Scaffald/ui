/**
 * Input Addon components
 * Composable addon components for Input fields
 * Maps to Figma External Addon and Left/Right Side Base components
 *
 * These components can be used independently to build custom input layouts
 *
 * @example
 * ```tsx
 * import {
 *   InputExternalAddon,
 *   InputLeftSide,
 *   InputRightSide
 * } from '@scaffald/ui'
 *
 * <View style={{ flexDirection: 'row' }}>
 *   <InputExternalAddon>https://</InputExternalAddon>
 *   <View style={inputStyle}>
 *     <InputLeftSide icon={SearchIcon} />
 *     <TextInput />
 *     <InputRightSide icon={InfoIcon} />
 *   </View>
 * </View>
 * ```
 */

import { View, Text, Pressable, Platform, type ViewStyle, type TextStyle } from 'react-native'
import { useThemeContext } from '../../theme'
import type { IconComponent } from '../types'
import { hitTargetProps } from '../../accessibility/hitTarget'
import {
  getFieldPalette,
  getFieldRadius,
  getFieldSizes,
  getFieldTextStyle,
  withAlpha,
  type FieldSize,
} from './field'

export interface InputExternalAddonProps {
  /**
   * Addon text content (e.g., "https://")
   */
  children: string

  /**
   * Input type variant
   * @default 'classic'
   */
  type?: 'classic' | 'line'

  /**
   * Border color (derived from input state)
   */
  borderColor?: string

  /**
   * Field size the addon sits beside
   * @default 'md'
   */
  size?: FieldSize

  /**
   * Which edge of the field the addon joins
   * @default 'start'
   */
  position?: 'start' | 'end'

  /**
   * Custom container style
   */
  style?: ViewStyle

  /**
   * Custom text style
   */
  textStyle?: TextStyle
}

/**
 * External Addon (Prefix / Suffix) component
 * Joined to the field's edge, e.g. "https://" before or ".com" after.
 */
export function InputExternalAddon({
  children,
  type = 'classic',
  borderColor,
  size = 'md',
  position = 'start',
  style,
  textStyle,
}: InputExternalAddonProps) {
  // Read the theme: this was pinned to the light palette, so in dark mode the
  // prefix of a URL field ("scaffald.com/users/") sat on a near-white block
  // (Scaffald/SaaS#1027).
  const { theme, tokens } = useThemeContext()
  const { borderRadius } = tokens
  const fieldRadius = getFieldRadius(tokens)
  const palette = getFieldPalette(theme, tokens)
  const s = getFieldSizes(tokens)[size]
  const isStart = position === 'start'
  const outerRadius = type === 'line' ? borderRadius.none : fieldRadius

  const containerStyle: ViewStyle = {
    backgroundColor: type === 'line' ? 'transparent' : palette.addonBackground,
    borderWidth: type === 'line' ? 0 : 1,
    borderBottomWidth: 1,
    ...(isStart ? { borderRightWidth: 0 } : { borderLeftWidth: 0 }),
    borderColor: borderColor ?? palette.border,
    paddingHorizontal: type === 'line' ? 0 : s.paddingHorizontal,
    ...(type === 'line' && (isStart ? { paddingRight: s.gap } : { paddingLeft: s.gap })),
    borderTopLeftRadius: isStart ? outerRadius : borderRadius.none,
    borderBottomLeftRadius: isStart ? outerRadius : borderRadius.none,
    borderTopRightRadius: isStart ? borderRadius.none : outerRadius,
    borderBottomRightRadius: isStart ? borderRadius.none : outerRadius,
    minHeight: s.height,
    justifyContent: 'center',
    // The addon keeps its width; the field beside it is the side that gives
    // (Scaffald/SaaS#1089).
    flexShrink: 0,
    ...(Platform.OS === 'web' &&
      ({ transition: 'border-color 120ms ease-out' } as unknown as ViewStyle)),
  }

  const textStyleBase: TextStyle = {
    ...getFieldTextStyle(theme, size, {}, tokens),
    color: palette.addonText,
  }

  return (
    <View style={[containerStyle, style]}>
      <Text style={[textStyleBase, textStyle]} numberOfLines={1}>
        {children}
      </Text>
    </View>
  )
}

export interface InputLeftSideProps {
  /**
   * Icon component to display
   */
  icon?: IconComponent

  /**
   * Or text content
   */
  text?: string

  /**
   * Icon/Text color
   */
  color?: string

  /**
   * Icon size
   * @default 16
   */
  size?: number

  /**
   * Custom container style
   */
  style?: ViewStyle
}

/**
 * Left Side (Leading) component
 * Displays icon or text on the left side of the input
 */
export function InputLeftSide({ icon: Icon, text, color, size = 16, style }: InputLeftSideProps) {
  const { theme, tokens } = useThemeContext()
  const palette = getFieldPalette(theme, tokens)
  const iconColor = color ?? palette.icon

  return (
    <View style={[{ justifyContent: 'center', flexShrink: 0 }, style]}>
      {Icon && (
        <View style={{ width: size, height: size }}>
          <Icon size={size} color={iconColor} />
        </View>
      )}
      {text && <Text style={{ ...getFieldTextStyle(theme, 'md', {}, tokens), color: palette.addonText }}>{text}</Text>}
    </View>
  )
}

export interface InputRightSideProps {
  /**
   * Icon component to display
   */
  icon?: IconComponent

  /**
   * Icon color
   */
  color?: string

  /**
   * Icon size
   * @default 16
   */
  size?: number

  /**
   * When provided, makes the icon pressable (e.g. password visibility toggle)
   */
  onPress?: () => void

  /**
   * Accessibility label for pressable icon
   */
  accessibilityLabel?: string

  /**
   * Custom container style
   */
  style?: ViewStyle
}

/**
 * Right Side (Trailing) component
 * Displays icon on the right side of the input.
 * When onPress is provided, the icon is wrapped in a Pressable with a
 * 28px hit area, a hover wash and a focus ring, so it is a real button.
 */
export function InputRightSide({
  icon: Icon,
  color,
  size = 16,
  onPress,
  accessibilityLabel,
  style,
}: InputRightSideProps) {
  const { theme, tokens } = useThemeContext()
  const palette = getFieldPalette(theme, tokens)
  const iconColor = color ?? palette.icon

  const iconContent = Icon ? (
    <View style={{ width: size, height: size }}>
      <Icon size={size} color={iconColor} />
    </View>
  ) : null

  const containerStyle: ViewStyle = { justifyContent: 'center', alignItems: 'center', flexShrink: 0 }

  if (onPress && iconContent) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityLabel={accessibilityLabel ?? 'Toggle'}
        accessibilityRole="button"
        {...hitTargetProps(28, 28)}
        style={(state) => {
          const { pressed, hovered, focused } = state as {
            pressed: boolean
            hovered?: boolean
            focused?: boolean
          }
          return [
            containerStyle,
            {
              width: 28,
              height: 28,
              marginRight: -6,
              borderRadius: tokens.borderRadius.m,
            },
            (hovered || pressed) && { backgroundColor: palette.addonBackground },
            Platform.OS === 'web' &&
              ({
                cursor: 'pointer',
                outlineStyle: 'none',
                transition: 'background-color 120ms ease-out',
                boxShadow: focused ? `0 0 0 2px ${withAlpha(palette.borderFocus, 0.6)}` : 'none',
              } as unknown as ViewStyle),
            style,
          ]
        }}
      >
        {iconContent}
      </Pressable>
    )
  }

  return <View style={[containerStyle, style]}>{iconContent}</View>
}
