/**
 * SliderHandle component
 * Draggable handle for the slider with states
 */

import { View, StyleSheet, Platform } from 'react-native'
import type { ViewStyle } from 'react-native'
import { colors } from '../../tokens/colors'
import { useThemeContext } from '../../theme'
import type { SliderColor, SliderHandleState } from './Slider.types'
import { webStyle } from '../../utils/webStyles'

export interface SliderHandleProps {
  /**
   * Handle state
   * @default 'default'
   */
  state?: SliderHandleState

  /**
   * Color variant
   * @default 'primary'
   */
  color?: SliderColor

  /**
   * Disabled state
   * @default false
   */
  disabled?: boolean

  /**
   * Custom style for the handle
   */
  style?: ViewStyle
}

const HANDLE_SIZE = 20 // 20px thumb on a 4px track

export function SliderHandle({
  state = 'default',
  color: _color = 'primary',
  disabled = false,
  style,
}: SliderHandleProps) {
  const { theme } = useThemeContext()
  const active = state === 'active' && !disabled

  // A white thumb with a hairline edge (so it holds its shape on the light
  // ground) and a short, soft shadow. Dragging lifts the shadow a step.
  const baseStyle: ViewStyle = {
    width: HANDLE_SIZE,
    height: HANDLE_SIZE,
    borderRadius: HANDLE_SIZE / 2,
    borderWidth: 1,
    borderColor: theme === 'dark' ? colors.gray[300] : colors.border.light.muted,
    backgroundColor: disabled ? colors.bg[theme].muted : colors.white,
    ...(Platform.OS === 'web'
      ? ({
          boxShadow: disabled
            ? 'none'
            : active
              ? '0 2px 6px rgba(22, 17, 13, 0.22)'
              : '0 1px 3px rgba(22, 17, 13, 0.16)',
          transition: 'box-shadow 100ms ease-out',
        } as ViewStyle)
      : {
          shadowColor: colors.gray[900],
          shadowOffset: { width: 0, height: active ? 2 : 1 },
          shadowOpacity: disabled ? 0 : active ? 0.22 : 0.16,
          shadowRadius: active ? 3 : 1.5,
          elevation: disabled ? 0 : 2,
        }),
  }

  const webHandleStyle = webStyle({
    cursor: disabled ? 'not-allowed' : active ? 'grabbing' : 'grab',
    userSelect: 'none',
  })

  return <View style={[styles.handle, baseStyle, webHandleStyle, style]} />
}

const styles = StyleSheet.create({
  handle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
})
