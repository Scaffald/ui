/**
 * Toast component
 * Individual toast notification element
 */

import type React from 'react'
import { useEffect, useRef, useMemo, useCallback } from 'react'
import { View, Pressable, Animated, Easing, StyleSheet, Platform, type ViewStyle } from 'react-native'
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react-native'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { useThemeContext } from '../../theme'
import { defaultTheme, type Theme } from '../../theme/createTheme'
import { spacing } from '../../tokens/spacing'
import { borderWidth } from '../../tokens/borders'
import { fontWeight, maxFontSizeMultiplier } from '../../tokens/typography'
import { getStatusTone } from '../Alert/tone'
import { getShadowStyle, getStateTransition, surfaceMotion } from '../Card/surface'
import { Text } from '../Typography'
import { Row } from '../Layout'
import type { ToastProps, ToastVariant } from './Toast.types'
import { hitSlopProps, hitTargetProps } from '../../accessibility/hitTarget'
import { useReducedMotion } from '../../animation/useReducedMotion'

/** The dismiss cross is drawn at 24px and takes a 44pt touch (#1540). */
const DISMISS_HIT_TARGET = hitTargetProps(24, 24)

/**
 * A toast floats over the page and cannot scroll, so at the largest
 * accessibility text size (about 3.1x) an uncapped message ran off the bottom
 * of the screen. Its text holds the title ceiling (2x) instead (#1580).
 */
const TOAST_TEXT_CEILING = maxFontSizeMultiplier.title

// ============================================================================
// Constants
// ============================================================================

type VariantColors = { bg: string; border: string; icon: string }

/**
 * Status tints per theme, from the shared status tones (Alert/tone.ts) so a
 * success toast and a success alert are the same green. Title and message use
 * the theme-aware `Text`, which is light in dark mode, so the surface goes dark
 * with it: the 900 step of each ramp in dark, the 50 step in light
 * (Scaffald/SaaS#1466). `icon` is the outline glyph's colour, drawn on the
 * surface: 3:1 or better in both themes.
 */
export function getToastColors(
  theme: ResolvedThemeMode,
  variant: ToastVariant,
  tokens: Theme = defaultTheme
): VariantColors {
  const tone = getStatusTone(theme, variant, tokens)
  return { bg: tone.surface, border: tone.border, icon: tone.accent }
}

const DEFAULT_ICONS: Record<ToastVariant, typeof Info> = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  error: XCircle,
}

/** On web, native driver is not supported; use JS driver to avoid console warning. */
const USE_NATIVE_DRIVER = Platform.OS !== 'web'

// ============================================================================
// Toast Component
// ============================================================================

/**
 * Toast - Individual toast notification
 *
 * @example
 * <Toast
 *   id="toast-1"
 *   variant="success"
 *   title="Success"
 *   message="Your changes have been saved"
 *   onDismiss={() => {}}
 * />
 */
export function Toast({
  id,
  title,
  message,
  variant = 'info',
  duration = 5000,
  dismissible = true,
  icon,
  action,
  onDismiss,
  style,
  testID,
}: ToastProps): React.ReactElement {
  const fadeAnim = useRef(new Animated.Value(0)).current
  const translateAnim = useRef(new Animated.Value(-surfaceMotion.travel * 2)).current
  const prefersReducedMotion = useReducedMotion()

  // Animate in on mount
  useEffect(() => {
    if (prefersReducedMotion) {
      // No travel: the toast fades in where it will sit. `useReducedMotion()`
      // answers just after mount, so this also cuts short a slide that began.
      translateAnim.stopAnimation()
      translateAnim.setValue(0)
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: surfaceMotion.exit,
        useNativeDriver: USE_NATIVE_DRIVER,
      }).start()
      return
    }
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: surfaceMotion.enter,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(translateAnim, {
        toValue: 0,
        duration: surfaceMotion.enter,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start()
  }, [fadeAnim, translateAnim, prefersReducedMotion])

  const handleDismiss = useCallback(() => {
    if (prefersReducedMotion) {
      // Fade out in place.
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: surfaceMotion.exit,
        useNativeDriver: USE_NATIVE_DRIVER,
      }).start(() => {
        onDismiss()
      })
      return
    }
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: surfaceMotion.exit,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(translateAnim, {
        toValue: -surfaceMotion.travel * 2,
        duration: surfaceMotion.exit,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start(() => {
      onDismiss()
    })
  }, [fadeAnim, translateAnim, onDismiss, prefersReducedMotion])

  // Auto-dismiss after duration
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        handleDismiss()
      }, duration)
      return () => clearTimeout(timer)
    }
  }, [duration, handleDismiss])

  const { theme, tokens } = useThemeContext()
  const { colors } = tokens
  const themed = useMemo(() => themedStyles(tokens), [tokens])
  const variantColors = getToastColors(theme, variant, tokens)

  const containerStyle = useMemo<ViewStyle>(
    () => ({
      backgroundColor: variantColors.bg,
      borderColor: variantColors.border,
      borderWidth: borderWidth.thin,
      borderRadius: tokens.borderRadius.l,
      paddingVertical: spacing[12],
      paddingLeft: spacing[12],
      paddingRight: spacing[8],
      ...getShadowStyle('l', tokens),
    }),
    [variantColors, tokens]
  )

  const renderIcon = () => {
    if (icon) {
      return <View style={styles.icon}>{icon}</View>
    }
    const Glyph = DEFAULT_ICONS[variant]
    return (
      <View style={styles.icon}>
        <Glyph size={18} color={variantColors.icon} strokeWidth={2} />
      </View>
    )
  }

  // Errors and warnings interrupt; the rest wait their turn.
  const urgent = variant === 'error' || variant === 'warning'

  return (
    <Animated.View
      style={[
        containerStyle,
        {
          opacity: fadeAnim,
          transform: [{ translateY: translateAnim }],
        },
        style,
      ]}
      testID={testID}
      accessibilityRole={urgent ? 'alert' : undefined}
      accessibilityLiveRegion={urgent ? 'assertive' : 'polite'}
      {...(Platform.OS === 'web' ? ({ role: urgent ? 'alert' : 'status' } as Record<string, unknown>) : null)}
    >
      <Row gap={10} align="flex-start">
        {renderIcon()}

        <View style={styles.content}>
          {title && (
            <Text
              weight="semibold"
              size="md"
              style={themed.title}
              maxFontSizeMultiplier={TOAST_TEXT_CEILING}
            >
              {title}
            </Text>
          )}
          {typeof message === 'string' ? (
            <Text
              size="sm"
              color="secondary"
              style={themed.message}
              maxFontSizeMultiplier={TOAST_TEXT_CEILING}
            >
              {message}
            </Text>
          ) : (
            message
          )}

          {action && (
            <View style={styles.actionContainer}>
              <Pressable
                // Taking the action answers the toast: "Try again" should not
                // leave the failure it is retrying on screen.
                onPress={() => {
                  action.onPress()
                  handleDismiss()
                }}
                {...hitSlopProps(8)}
                accessibilityRole="button"
                accessibilityLabel={action.label}
                style={({ pressed }) => [themed.actionButton, pressed && styles.actionPressed]}
              >
                {(state) => {
                  const { hovered } = state as typeof state & { hovered?: boolean }
                  return (
                    <Text
                      maxFontSizeMultiplier={TOAST_TEXT_CEILING}
                      style={{
                        ...themed.actionText,
                        color: getStatusTone(theme, variant, tokens).text,
                        textDecorationLine: hovered ? 'underline' : 'none',
                      }}
                    >
                      {action.label}
                    </Text>
                  )
                }}
              </Pressable>
            </View>
          )}
        </View>

        {dismissible && (
          <Pressable
            onPress={handleDismiss}
            {...DISMISS_HIT_TARGET}
            style={(state) => {
              const { pressed, hovered } = state as typeof state & { hovered?: boolean }
              return [
                styles.dismissButton,
                themed.dismissButton,
                getStateTransition(),
                (hovered || pressed) && { backgroundColor: colors.fills[theme].tertiary },
              ]
            }}
            accessibilityLabel="Dismiss notification"
            accessibilityRole="button"
          >
            <X size={16} color={colors.icon[theme].muted} strokeWidth={2} />
          </Pressable>
        )}
      </Row>
    </Animated.View>
  )
}

// ============================================================================
// Styles
// ============================================================================

const styles = StyleSheet.create({
  icon: {
    // 18px glyph centred on the title's 22px first line.
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    gap: spacing[2],
    paddingTop: 1,
  },
  actionContainer: {
    marginTop: spacing[6],
    alignItems: 'flex-start',
  },
  actionPressed: {
    opacity: 0.7,
  },
  dismissButton: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

/** The parts a brand can change: corners, typeface and type size. */
function themedStyles(tokens: Theme) {
  const { borderRadius, fontSize, lineHeight } = tokens
  return StyleSheet.create({
    title: {
      lineHeight: lineHeight.md,
    },
    message: {
      lineHeight: lineHeight.sm,
    },
    actionButton: {
      borderRadius: borderRadius.s,
    },
    actionText: {
      ...tokens.font('body', fontWeight.semibold),
      fontSize: fontSize.md,
      lineHeight: lineHeight.md,
    },
    dismissButton: {
      borderRadius: borderRadius.m,
    },
  })
}
