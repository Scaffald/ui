/**
 * Spinner component
 * Loading indicator with size and color variants
 */

import { View, ActivityIndicator, StyleSheet, Platform } from 'react-native'
import { colors } from '../../tokens/colors'
import type { SpinnerProps } from './Spinner.types'
import { useThemeContext } from '../../theme'
import { webStyle } from '../../utils/webStyles'

// iOS 26 spoke opacities (8 spokes, clockwise from top)
const IOS_SPOKE_OPACITIES = [1, 0.87, 0.75, 0.63, 0.51, 0.39, 0.27, 0.15]

function IOSSpinner({ size: dimension, color: spokeColor }: { size: number; color: string }) {
  const spokeWidth = Math.round(dimension * 0.133)  // ~4px at 30px
  const spokeHeight = Math.round(dimension * 0.333)  // ~10px at 30px
  const spokeRadius = spokeWidth / 2

  // Inject rotation animation
  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    const styleId = 'ios-spinner-animation'
    if (!document.getElementById(styleId)) {
      const el = document.createElement('style')
      el.id = styleId
      el.textContent = `
        @keyframes ios-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `
      document.head.appendChild(el)
    }
  }

  return (
    <View
      style={[
        { width: dimension, height: dimension, position: 'relative' as const },
        Platform.OS === 'web'
          ? ({ animation: 'ios-spin 1s steps(8) infinite' } as unknown as import('react-native').ViewStyle)
          : undefined,
      ]}
    >
      {IOS_SPOKE_OPACITIES.map((opacity, i) => {
        const angle = i * 45
        return (
          <View
            key={i}
            style={{
              position: 'absolute',
              top: 0,
              left: (dimension - spokeWidth) / 2,
              width: spokeWidth,
              height: dimension / 2,
              alignItems: 'center',
              transform: [
                { translateX: 0 },
                { translateY: dimension / 2 },
                { rotate: `${angle}deg` },
                { translateY: -dimension / 2 },
              ],
            }}
          >
            <View
              style={{
                width: spokeWidth,
                height: spokeHeight,
                borderRadius: spokeRadius,
                backgroundColor: spokeColor,
                opacity,
              }}
            />
          </View>
        )
      })}
    </View>
  )
}

/**
 * Ring diameters. The ring used to run 48–128px (an 80px default), a size you
 * only want for a page loader; a kit spinner lives inside buttons, rows and
 * panels. Now xs/sm/md fit inline and lg/xl are for a section or a page.
 */
export const SPINNER_SIZES = { xs: 12, sm: 16, md: 20, lg: 32, xl: 48 } as const
const RING_WIDTH = { xs: 1.5, sm: 2, md: 2, lg: 2.5, xl: 3 } as const

export function Spinner({
  size = 'md',
  color = 'primary',
  variant = 'default',
  style,
  visible = true,
  accessibilityLabel = 'Loading',
}: SpinnerProps) {
  const { theme } = useThemeContext()

  if (!visible) return null

  const spinnerSize = SPINNER_SIZES[size] ?? SPINNER_SIZES.md
  // Teal is the interactive accent, read per theme: primary[500] sits at 3.4:1
  // on the dark ground and all but disappears, so dark takes the lighter step.
  const spinnerColor = color === 'primary' ? colors.fg[theme].active : colors.fg[theme].muted
  // The track the arc runs on, so the ring reads as a ring at any size.
  const trackColor = theme === 'dark' ? colors.border.dark.subtle : colors.border.light.default

  const a11y = {
    accessibilityRole: 'progressbar' as const,
    accessibilityLabel,
    accessibilityState: { busy: true },
    'aria-busy': true,
  }

  // iOS 26 variant — 8-spoke activity indicator
  if (variant === 'ios') {
    const iosSize = size === 'xs' || size === 'sm' ? 22 : 30
    const iosColor = colors.labels[theme].secondary
    return (
      <View style={[styles.container, style]} {...a11y}>
        <IOSSpinner size={iosSize} color={iosColor} />
      </View>
    )
  }

  if (Platform.OS === 'web') {
    const borderWidth = RING_WIDTH[size] ?? 2

    // Inject CSS animation if not already present
    if (typeof document !== 'undefined') {
      const styleId = 'spinner-spin-animation'
      if (!document.getElementById(styleId)) {
        const el = document.createElement('style')
        el.id = styleId
        el.textContent = `
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `
        document.head.appendChild(el)
      }
    }

    return (
      <View style={[styles.container, style]} {...a11y}>
        <View
          style={[
            styles.webSpinner,
            {
              width: spinnerSize,
              height: spinnerSize,
              borderWidth,
              borderColor: trackColor,
              borderTopColor: spinnerColor,
              borderRadius: spinnerSize / 2,
            },
            webStyle({ animation: 'spin 0.8s linear infinite' }),
          ]}
        />
      </View>
    )
  }

  // Native: ActivityIndicator only has two sizes; pick the one that fits the box.
  return (
    <View style={[styles.container, style]} {...a11y}>
      <View
        style={{
          width: spinnerSize,
          height: spinnerSize,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator size={spinnerSize >= 32 ? 'large' : 'small'} color={spinnerColor} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  webSpinner: {
    borderRadius: 9999,
  },
})
