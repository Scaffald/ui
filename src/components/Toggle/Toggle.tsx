/**
 * Toggle component
 * Switch with a smooth thumb-slide animation, driven by vanilla `Animated`
 * on the native driver.
 *
 * @example
 * ```tsx
 * <Toggle checked={isEnabled} onChange={setIsEnabled} label="Enable notifications" />
 * ```
 */

import { useEffect, useId, useRef, useState } from 'react'
import { Animated, Platform, StyleSheet, View } from 'react-native'
import { SelectionRoot } from '../Checkbox/SelectionRoot'
import { spacing } from '../../tokens/spacing'
import type { ToggleProps } from './Toggle.types'
import { useThemeContext } from '../../theme'
import { a11yState } from '../../accessibility/a11yState'
import { hitTargetProps } from '../../accessibility/hitTarget'
import {
  controlWebBase,
  focusRingStyle,
  selectionColors,
  useControlInteraction,
} from '../Button/interaction'
import { SelectionLabel, getSelectionLabelLineHeight } from '../Checkbox/SelectionLabel'
import { useHaptics } from '../../platform/useHaptics'
import { useReducedMotion } from '../../animation/useReducedMotion'
import { springConfigs } from '../../animation/presets'

const SIZE_CONFIG = {
  sm: {
    trackWidth: 36,
    trackHeight: 20,
    thumbSize: 16,
    thumbOffset: 2,
    thumbTranslate: 36 - 16 - 2 - 2,
  },
  md: {
    trackWidth: 44,
    trackHeight: 24,
    thumbSize: 20,
    thumbOffset: 2,
    thumbTranslate: 44 - 20 - 2 - 2,
  },
} as const

export function Toggle({
  checked: checkedProp,
  onChange,
  size = 'md',
  color = 'primary',
  disabled = false,
  decorative = false,
  error = false,
  errorMessage,
  showError = true,
  label,
  helperText,
  optional = false,
  labelElement,
  style,
  contentStyle,
  labelStyle,
  helperTextStyle,
  accessibilityLabel,
}: ToggleProps) {
  const [internalChecked, setInternalChecked] = useState(false)
  const isControlled = checkedProp !== undefined
  const checked = isControlled ? checkedProp : internalChecked

  const shouldShowError = showError && error
  const displayMessage = shouldShowError && errorMessage ? errorMessage : helperText

  // The name is the label alone, so the helper or error line is tied on as the
  // description; without it a screen reader never says why the box is wrong.
  const messageId = `selection-message-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`

  const { theme, tokens } = useThemeContext()
  const { colors } = tokens
  const { isHovered, isFocusVisible, interactiveProps } = useControlInteraction(disabled)
  const prefersReducedMotion = useReducedMotion()
  const haptics = useHaptics()

  const sizeConfig = SIZE_CONFIG[size]

  const thumbPosition = useRef(
    new Animated.Value(checked ? sizeConfig.thumbTranslate : 0)
  ).current

  useEffect(() => {
    const target = checked ? sizeConfig.thumbTranslate : 0
    if (prefersReducedMotion) {
      thumbPosition.setValue(target)
      return
    }
    Animated.spring(thumbPosition, {
      toValue: target,
      damping: springConfigs.snappy.damping,
      stiffness: springConfigs.snappy.stiffness,
      mass: springConfigs.snappy.mass,
      useNativeDriver: true,
    }).start()
  }, [checked, sizeConfig.thumbTranslate, prefersReducedMotion, thumbPosition])

  const handlePress = () => {
    if (disabled) return
    haptics.impact('light')
    const newValue = !checked
    if (!isControlled) setInternalChecked(newValue)
    onChange?.(newValue)
  }

  const trackColors = (pressed: boolean) => {
    const dark = theme === 'dark'
    if (disabled) {
      return {
        track: checked
          ? dark ? colors.primary[800] : colors.primary[200]
          : colors.bg[theme].emphasis,
        thumb: dark ? colors.gray[500] : colors.white,
      }
    }
    if (color === 'red-green') {
      // A status switch: red when off, green when on — both are "set".
      const palette = selectionColors(theme, {
        on: true,
        tone: checked ? 'success' : 'error',
        hovered: isHovered,
        pressed,
      }, tokens)
      return { track: palette.fill, thumb: colors.white }
    }
    if (checked) {
      const palette = selectionColors(theme, {
        on: true,
        tone: color === 'gray' ? 'gray' : 'primary',
        hovered: isHovered,
        pressed,
      }, tokens)
      return { track: palette.fill, thumb: color === 'gray' && dark ? colors.gray[900] : colors.white }
    }
    // Off: a neutral track the white thumb still stands out on, in both themes.
    const off = dark
      ? pressed ? colors.gray[400] : isHovered ? colors.gray[500] : colors.gray[600]
      : pressed ? colors.gray[500] : isHovered ? colors.gray[400] : colors.gray[300]
    return { track: off, thumb: colors.white }
  }

  const gap = size === 'sm' ? spacing[8] : spacing[10]
  // Centre the track on the label's first line.
  const labelLineHeight = getSelectionLabelLineHeight(size, tokens)
  const trackOffset = Math.max(0, (labelLineHeight - sizeConfig.trackHeight) / 2)

  return (
    <View style={[styles.container, style]}>
      <SelectionRoot
        decorative={decorative}
        onPress={handlePress}
        disabled={disabled}
        accessibilityRole="switch"
        accessibilityLabel={accessibilityLabel ?? label}
        {...a11yState({ checked, disabled })}
        aria-describedby={displayMessage ? messageId : undefined}
        {...interactiveProps}
        // The track is 20 or 24px tall; the switch takes a 44pt touch (#1540).
        {...hitTargetProps(sizeConfig.trackHeight)}
        style={[styles.pressable, { gap }, controlWebBase(disabled)]}
      >
        {({ pressed }) => {
          const { track, thumb } = trackColors(pressed && !disabled)
          return (
            <>
              <View style={{ paddingTop: label || labelElement ? trackOffset : 0 }}>
                <View
                  style={[
                    styles.toggleTrack,
                    controlWebBase(disabled),
                    {
                      width: sizeConfig.trackWidth,
                      height: sizeConfig.trackHeight,
                      borderRadius: tokens.borderRadius.max,
                      backgroundColor: track,
                    },
                    isFocusVisible && focusRingStyle(theme, undefined, tokens),
                    contentStyle,
                  ]}
                >
                  <Animated.View
                    style={[
                      styles.toggleThumb,
                      {
                        width: sizeConfig.thumbSize,
                        height: sizeConfig.thumbSize,
                        borderRadius: tokens.borderRadius.max,
                        backgroundColor: thumb,
                        transform: [{ translateX: thumbPosition }],
                      },
                      // The thumb's shadow is the darkest neutral; native takes a colour here.
                      Platform.OS !== 'web' && { shadowColor: colors.gray[900] },
                      disabled && styles.thumbFlat,
                    ]}
                  />
                </View>
              </View>

              <SelectionLabel
                theme={theme}
                size={size}
                disabled={disabled}
                label={label}
                labelElement={labelElement}
                optional={optional}
                message={displayMessage}
                messageId={messageId}
                messageType={disabled ? 'disabled' : shouldShowError ? 'error' : 'default'}
                labelStyle={labelStyle}
                helperTextStyle={helperTextStyle}
              />
            </>
          )
        }}
      </SelectionRoot>
    </View>
  )
}

export type { ToggleProps, ToggleSize, ToggleColor, ToggleState } from './Toggle.types'

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'flex-start' },
  // Shrinks, as Checkbox and Radio do, so a long label wraps in a narrow column
  // instead of running over what is beside it.
  pressable: { flexDirection: 'row', alignItems: 'flex-start', flexShrink: 1 },
  toggleTrack: {
    justifyContent: 'center',
    padding: spacing[2],
  },
  toggleThumb: {
    ...Platform.select({
      web: { boxShadow: '0 1px 2px rgba(22, 17, 13, 0.2), 0 1px 1px rgba(22, 17, 13, 0.06)' },
      default: {
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 1.5,
        elevation: 1,
      },
    }),
  },
  thumbFlat: Platform.select({
    web: { boxShadow: 'none' },
    default: { shadowOpacity: 0, elevation: 0 },
  }) as object,
})
