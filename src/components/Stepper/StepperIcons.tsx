/**
 * Icons for Stepper component
 */

import Svg, { Path } from 'react-native-svg'
import { useThemeContext } from '../../theme'
import { colors } from '../../tokens/colors'

interface CheckIconProps {
  size?: number
  color?: string
}

/**
 * Checkmark icon for completed steps
 */
export function CheckIcon({ size = 16, color = '#FFFFFF' }: CheckIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 12 12" fill="none">
      <Path
        d="M2 6L5 9L10 3"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  )
}

interface ArrowRightIconProps {
  size?: number
  color?: string
}

/**
 * Right arrow icon for step separators
 */
export function ArrowRightIcon({ size = 20, color: colorProp }: ArrowRightIconProps) {
  // Themed default: the slate #637083 it used to default to sat outside the
  // warm palette and was too dim on the dark ground (#1554).
  const { theme } = useThemeContext()
  const color = colorProp ?? colors.icon[theme].subtle
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none">
      <Path
        d="M7.5 5L12.5 10L7.5 15"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  )
}
