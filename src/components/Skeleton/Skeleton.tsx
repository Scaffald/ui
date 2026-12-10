/**
 * Skeleton components
 * Loading placeholder components for showing content structure while loading
 */

import type React from 'react'
import { useEffect, useRef, useMemo, useState } from 'react'
import { View, Animated, Easing, StyleSheet, Platform, AccessibilityInfo, type LayoutChangeEvent, type ViewStyle, type DimensionValue } from 'react-native'
import { useThemeContext, useThemeTokens } from '../../theme'
import { spacing } from '../../tokens/spacing'
import type {
  SkeletonProps,
  SkeletonTextProps,
  SkeletonAvatarProps,
  SkeletonCardProps,
  SkeletonGroupProps,
  SkeletonBoxProps,
  SkeletonFormProps,
  SkeletonListProps,
  SkeletonShape,
  SkeletonAnimation,
} from './Skeleton.types'

// ============================================================================
// Constants
// ============================================================================

const DEFAULT_ANIMATION_DURATION = 1500

/**
 * Placeholder grounds. Light is the muted step (gray-200 was a heavier bar
 * than the text it stands in for); dark is the muted dark step (#1027).
 * The wave highlight is a soft band of the ground's own light, not a fixed
 * white bar — on dark that was a bright stripe sweeping the screen.
 */
const SKELETON_HIGHLIGHT = {
  light: 'rgba(255, 255, 255, 0.7)',
  dark: 'rgba(255, 255, 255, 0.05)',
} as const

/** Honour "reduce motion": the placeholder still shows, it just holds still. */
function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.matchMedia) {
      // `?.`: a stubbed matchMedia can return nothing (see useReducedMotion).
      return window.matchMedia('(prefers-reduced-motion: reduce)')?.matches ?? false
    }
    return false
  })
  useEffect(() => {
    if (Platform.OS === 'web') return
    let alive = true
    AccessibilityInfo.isReduceMotionEnabled?.()
      .then((v) => {
        if (alive) setReduced(v)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])
  return reduced
}

/** The corner each shape takes when none is given, on the theme's radii. */
function shapeRadius(shape: SkeletonShape, radii: { xs: number; xxs: number }): number {
  if (shape === 'circle') return 9999
  return shape === 'text' ? radii.xxs : radii.xs
}

/** On web, native driver is not supported; use JS driver to avoid console warning. */
const USE_NATIVE_DRIVER = Platform.OS !== 'web'

// ============================================================================
// Animation Hooks
// ============================================================================

function usePulseAnimation(animation: SkeletonAnimation, duration: number) {
  const animValue = useRef(new Animated.Value(0)).current

  useEffect(() => {
    if (animation === 'none' || animation === 'wave') {
      animValue.setValue(0)
      return
    }

    Animated.loop(
      Animated.sequence([
        Animated.timing(animValue, {
          toValue: 1,
          duration: duration / 2,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(animValue, {
          toValue: 0,
          duration: duration / 2,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    ).start()

    return () => {
      animValue.stopAnimation()
    }
  }, [animation, duration, animValue])

  return animValue
}

function useShimmerAnimation(animation: SkeletonAnimation, duration: number) {
  const animValue = useRef(new Animated.Value(0)).current
  const [width, setWidth] = useState(0)

  useEffect(() => {
    if (animation !== 'wave' || width === 0) return

    Animated.loop(
      Animated.timing(animValue, {
        toValue: 1,
        duration,
        easing: Easing.linear,
        useNativeDriver: USE_NATIVE_DRIVER,
      })
    ).start()

    return () => animValue.stopAnimation()
  }, [animation, duration, animValue, width])

  const translateX = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [-width, width],
  })

  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)

  return { translateX, onLayout }
}

// ============================================================================
// Skeleton Component
// ============================================================================

/**
 * Skeleton - Base loading placeholder component
 *
 * @example
 * // Basic rectangle
 * <Skeleton width={200} height={20} />
 *
 * @example
 * // Circle (avatar placeholder)
 * <Skeleton width={48} height={48} shape="circle" />
 *
 * @example
 * // Text line
 * <Skeleton width="100%" height={16} shape="text" />
 */
export function Skeleton({
  width = '100%',
  height = 20,
  shape = 'rectangle',
  borderRadius,
  animation: requestedAnimation = 'wave',
  animationDuration = DEFAULT_ANIMATION_DURATION,
  style,
  testID,
}: SkeletonProps): React.ReactElement {
  const reducedMotion = useReducedMotion()
  const animation: SkeletonAnimation = reducedMotion ? 'none' : requestedAnimation
  const pulseValue = usePulseAnimation(animation, animationDuration)
  const { translateX, onLayout } = useShimmerAnimation(animation, animationDuration)

  // gray-200 was a pale bar on the dark ground, brighter than the content it
  // stands in for (#1027). The muted ground reads as "something loads here"
  // in both themes.
  const { theme, tokens } = useThemeContext()
  const mode = theme === 'dark' ? 'dark' : 'light'
  const palette = { base: tokens.colors.bg[mode].muted, highlight: SKELETON_HIGHLIGHT[mode] }
  const baseColor = palette.base
  const computedRadius = borderRadius ?? shapeRadius(shape, tokens.borderRadius)

  const containerStyle = useMemo<ViewStyle>(
    () => ({
      width,
      height,
      borderRadius: computedRadius,
      backgroundColor: baseColor,
      overflow: 'hidden',
    }),
    [width, height, computedRadius, baseColor]
  )

  const pulseStyle = animation === 'pulse' ? {
    opacity: pulseValue.interpolate({
      inputRange: [0, 1],
      outputRange: [1, 0.55],
    }),
  } : undefined

  return (
    <Animated.View
      style={[containerStyle, pulseStyle, style]}
      onLayout={onLayout}
      testID={testID}
      // A placeholder is decoration; the region that is loading announces it.
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {animation === 'wave' && (
        <Animated.View
          style={[
            {
              position: 'absolute',
              top: 0,
              bottom: 0,
              width: '40%',
              backgroundColor: palette.highlight,
              transform: [{ translateX }],
            },
            // Feather the band's edges on web so it reads as light, not a slab.
            Platform.OS === 'web' &&
              ({
                backgroundColor: 'transparent',
                backgroundImage: `linear-gradient(90deg, transparent, ${palette.highlight}, transparent)`,
              } as unknown as ViewStyle),
          ]}
        />
      )}
    </Animated.View>
  )
}

// ============================================================================
// SkeletonText Component
// ============================================================================

/**
 * SkeletonText - Multiple lines of text placeholder
 *
 * @example
 * <SkeletonText lines={3} lastLineWidth="60%" />
 */
export function SkeletonText({
  lines = 3,
  lastLineWidth = '60%',
  gap = spacing[8],
  lineHeight = 16,
  animation = 'pulse',
  animationDuration = DEFAULT_ANIMATION_DURATION,
  style,
  testID,
}: SkeletonTextProps): React.ReactElement {
  return (
    <View style={[{ gap }, style]} testID={testID}>
      {Array.from({ length: lines }).map((_, index) => {
        const isLastLine = index === lines - 1
        const width: DimensionValue = isLastLine ? lastLineWidth : '100%'

        return (
          <Skeleton
            key={index}
            width={width}
            height={lineHeight}
            shape="text"
            animation={animation}
            animationDuration={animationDuration}
          />
        )
      })}
    </View>
  )
}

// ============================================================================
// SkeletonAvatar Component
// ============================================================================

/**
 * SkeletonAvatar - Circular avatar placeholder
 *
 * @example
 * <SkeletonAvatar size={48} />
 */
export function SkeletonAvatar({
  size = 48,
  animation = 'pulse',
  animationDuration = DEFAULT_ANIMATION_DURATION,
  style,
  testID,
}: SkeletonAvatarProps): React.ReactElement {
  return (
    <Skeleton
      width={size}
      height={size}
      shape="circle"
      animation={animation}
      animationDuration={animationDuration}
      style={style}
      testID={testID}
    />
  )
}

// ============================================================================
// SkeletonCard Component
// ============================================================================

/**
 * SkeletonCard - Card-like skeleton with media, avatar, and text sections
 *
 * @example
 * <SkeletonCard hasMedia hasAvatar textLines={2} />
 */
export function SkeletonCard({
  hasMedia = false,
  mediaHeight = 180,
  hasAvatar = false,
  textLines = 3,
  animation = 'pulse',
  animationDuration = DEFAULT_ANIMATION_DURATION,
  style,
  testID,
}: SkeletonCardProps): React.ReactElement {
  const { theme, tokens } = useThemeContext()
  const { colors } = tokens
  const t = theme === 'dark' ? 'dark' : 'light'
  return (
    <View
      style={[
        styles.card,
        {
          borderRadius: tokens.borderRadius.l,
          backgroundColor: colors.bg[t].default,
          borderColor: t === 'dark' ? colors.border.dark.subtle : colors.border.light.default,
        },
        style,
      ]}
      testID={testID}
    >
      {hasMedia && (
        <Skeleton
          width="100%"
          height={mediaHeight}
          borderRadius={0}
          animation={animation}
          animationDuration={animationDuration}
        />
      )}

      <View style={styles.cardContent}>
        {hasAvatar && (
          <View style={styles.cardHeader}>
            <SkeletonAvatar
              size={40}
              animation={animation}
              animationDuration={animationDuration}
            />
            <View style={styles.cardHeaderText}>
              <Skeleton
                width={120}
                height={14}
                shape="text"
                animation={animation}
                animationDuration={animationDuration}
              />
              <Skeleton
                width={80}
                height={12}
                shape="text"
                animation={animation}
                animationDuration={animationDuration}
              />
            </View>
          </View>
        )}

        <SkeletonText
          lines={textLines}
          lastLineWidth="70%"
          animation={animation}
          animationDuration={animationDuration}
        />
      </View>
    </View>
  )
}

// ============================================================================
// SkeletonGroup Component
// ============================================================================

/**
 * SkeletonGroup - Group of skeleton items with consistent spacing
 *
 * @example
 * <SkeletonGroup gap={16} direction="column">
 *   <Skeleton height={20} />
 *   <Skeleton height={20} />
 *   <Skeleton height={20} />
 * </SkeletonGroup>
 */
export function SkeletonGroup({
  children,
  gap = spacing[12],
  direction = 'column',
  style,
}: SkeletonGroupProps): React.ReactElement {
  const groupStyle = useMemo<ViewStyle>(
    () => ({
      flexDirection: direction,
      gap,
    }),
    [direction, gap]
  )

  return <View style={[groupStyle, style]}>{children}</View>
}

// ============================================================================
// SkeletonBox Component (alias for rectangle Skeleton, parity with @unicornlove/ui)
// ============================================================================

/**
 * SkeletonBox - Rectangle skeleton placeholder (width, height, optional border radius)
 */
export function SkeletonBox({
  width = '100%',
  height = 20,
  // Unset, the rectangle takes the theme's `xs` corner in Skeleton.
  borderRadius,
  animated = true,
  style,
  testID,
}: SkeletonBoxProps): React.ReactElement {
  return (
    <Skeleton
      width={width}
      height={height}
      shape="rectangle"
      borderRadius={borderRadius}
      animation={animated ? 'wave' : 'none'}
      style={style}
      testID={testID}
    />
  )
}

// ============================================================================
// SkeletonForm Component
// ============================================================================

/**
 * SkeletonForm - Form-style skeleton (label + input rows)
 */
export function SkeletonForm({
  fields = 5,
  gap = spacing[12],
  animation = 'pulse',
  animationDuration = DEFAULT_ANIMATION_DURATION,
  style,
  testID,
}: SkeletonFormProps): React.ReactElement {
  const { borderRadius: radii } = useThemeTokens()
  return (
    <View style={[{ gap }, style]} testID={testID} accessibilityState={{ busy: true }} accessibilityLabel="Loading form">
      {Array.from({ length: fields }).map((_, index) => (
        <View key={`skeleton-form-field-${index}-${fields}`} style={{ gap: spacing[2] }}>
          <Skeleton
            width="30%"
            height={14}
            shape="text"
            animation={animation}
            animationDuration={animationDuration}
          />
          <Skeleton
            width="100%"
            height={40}
            borderRadius={radii.s}
            animation={animation}
            animationDuration={animationDuration}
          />
        </View>
      ))}
    </View>
  )
}

// ============================================================================
// SkeletonList Component
// ============================================================================

const CARD_VARIANTS = {
  job: { hasMedia: true, hasAvatar: true, textLines: 2 },
  profile: { hasAvatar: true, hasMedia: false, textLines: 3 },
  organization: { hasMedia: true, hasAvatar: false, textLines: 2 },
} as const

/**
 * SkeletonList - List of skeleton cards
 */
export function SkeletonList({
  count = 5,
  gap = spacing[12],
  variant = 'job',
  animation = 'pulse',
  animationDuration = DEFAULT_ANIMATION_DURATION,
  style,
  testID,
}: SkeletonListProps): React.ReactElement {
  const cardProps = CARD_VARIANTS[variant]
  return (
    <View style={[{ gap }, style]} testID={testID} accessibilityState={{ busy: true }} accessibilityLabel="Loading content list">
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonCard
          key={`skeleton-list-item-${index}-${count}`}
          {...cardProps}
          animation={animation}
          animationDuration={animationDuration}
        />
      ))}
    </View>
  )
}

// ============================================================================
// Styles
// ============================================================================

const styles = StyleSheet.create({
  // Colours are applied per theme in SkeletonCard: a module-level sheet
  // cannot read the theme, and this one pinned the card white (#1027).
  card: {
    overflow: 'hidden',
    borderWidth: 1,
  },
  cardContent: {
    padding: spacing[16],
    gap: spacing[12],
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[12],
    marginBottom: spacing[4],
  },
  cardHeaderText: {
    flex: 1,
    gap: spacing[4],
  },
})
