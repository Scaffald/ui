/**
 * Icons for ProgressIndicator component
 */

import { View, ActivityIndicator, Platform } from 'react-native'
import { Spinner } from '../Spinner'
import { CheckIcon } from '../Stepper/StepperIcons'
import { useThemeContext } from '../../theme'

interface SpinnerIconProps {
  size?: number
  color?: string
}

/**
 * Spinner icon (loading indicator)
 */
export function SpinnerIcon({ size = 24, color }: SpinnerIconProps) {
  const { theme, tokens } = useThemeContext()
  const { colors } = tokens
  const spinnerColor = color || colors.fg[theme].muted

  // The kit's ring on web, sized to the glyph slot; ActivityIndicator on
  // native (an explicit colour is honoured there).
  if (Platform.OS === 'web' && !color) {
    return <Spinner size={size <= 12 ? 'xs' : size <= 16 ? 'sm' : size <= 20 ? 'md' : 'lg'} color="gray" />
  }
  return <ActivityIndicator size="small" color={spinnerColor} />
}

interface CheckCircleIconProps {
  size?: number
  color?: string
}

/**
 * Check circle icon (success)
 */
export function CheckCircleIcon({ size = 24, color }: CheckCircleIconProps) {
  const { theme, tokens } = useThemeContext()
  const { colors } = tokens
  const fill = color ?? colors.fg[theme].success
  // Simple check circle using View borders for now
  // This should ideally be an SVG, but for React Native compatibility we'll use a simple implementation
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: fill,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <CheckIcon size={size * 0.5} color={colors.white} />
    </View>
  )
}

interface CancelIconProps {
  size?: number
  color?: string
}

/**
 * Cancel/X icon
 */
export function CancelIcon({ size = 24, color }: CancelIconProps) {
  const { theme, tokens } = useThemeContext()
  const { colors } = tokens
  const iconColor = color || colors.icon[theme].muted

  // Simple X icon using View borders
  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* X shape - two crossing lines */}
      <View
        style={{
          position: 'absolute',
          width: size * 0.6,
          height: 1.5,
          backgroundColor: iconColor,
          transform: [{ rotate: '45deg' }],
        }}
      />
      <View
        style={{
          position: 'absolute',
          width: size * 0.6,
          height: 1.5,
          backgroundColor: iconColor,
          transform: [{ rotate: '-45deg' }],
        }}
      />
    </View>
  )
}

