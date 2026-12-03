/**
 * LoadingOverlay – full-screen overlay with centered spinner
 * Use for blocking loading states (e.g. page load, submit).
 */

import { View, StyleSheet, Platform } from 'react-native'
import { useThemeContext } from '../../theme'
import { colors } from '../../tokens/colors'
import { Spinner } from '../Spinner'
import type { LoadingOverlayProps } from './LoadingOverlay.types'

export function LoadingOverlay({
  dimmed = true,
  dimOpacity,
  spinnerSize = 'md',
  spinnerColor = 'primary',
  style,
  accessibilityLabel = 'Loading',
}: LoadingOverlayProps) {
  const { theme } = useThemeContext()
  const wash =
    dimOpacity !== undefined ? `rgba(0,0,0,${dimOpacity})` : colors.bg[theme].glass
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ busy: true }}
      {...(Platform.OS === 'web' ? ({ 'aria-busy': true } as Record<string, unknown>) : null)}
      style={[
        styles.overlay,
        dimmed && { backgroundColor: wash },
        { pointerEvents: 'box-none' },
        style,
      ]}
    >
      <View style={styles.centered}>
        <Spinner size={spinnerSize} color={spinnerColor} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
})
