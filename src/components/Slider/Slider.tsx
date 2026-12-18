/**
 * Slider component
 * Interactive slider for single value or range selection
 */

import { useState } from 'react'
import { View, StyleSheet, Platform, Pressable } from 'react-native'
import type { SliderProps } from './Slider.types'
import { useThemeContext } from '../../theme'
import { a11yState } from '../../accessibility/a11yState'
import { useFocusVisible } from '../../platform/web/useFocusVisible'
import { focusRingStyle } from '../Button/interaction'
import { webStyle } from '../../utils/webStyles'
import { SliderTrack } from './SliderTrack'
import { SliderHandle } from './SliderHandle'
import { SliderTooltip } from './SliderTooltip'
import { useSlider } from './useSlider'
import { hitTargetProps } from '../../accessibility/hitTarget'

export function Slider({
  value,
  range,
  min = 0,
  max = 100,
  step = 1,
  color = 'primary',
  indicatorPosition = 'top',
  showIndicator = true,
  disabled = false,
  onValueChange,
  onRangeChange,
  style,
  trackStyle,
  fillStyle,
  handleStyle,
  tooltipStyle,
  minIcon,
  maxIcon,
  accessibilityLabel,
}: SliderProps) {
  const { theme, tokens } = useThemeContext()
  // Derive handle size from custom style or default (20px thumb)
  const handleHeight = (handleStyle?.height as number) ?? 20
  const handleWidth = (handleStyle?.width as number) ?? 20
  const halfHandle = Math.max(handleHeight, handleWidth) / 2
  const slider = useSlider({
    value,
    range,
    min,
    max,
    step,
    disabled,
    onValueChange,
    onRangeChange,
  })

  // Determine indicator position
  const actualIndicatorPosition = showIndicator === false ? 'none' : indicatorPosition

  // Calculate handle positions
  const handlePosition = slider.isRange ? undefined : slider.calculatePosition(slider.currentValue)
  const handleStartPosition = slider.isRange
    ? slider.calculatePosition(slider.currentRange[0])
    : undefined
  const handleEndPosition = slider.isRange
    ? slider.calculatePosition(slider.currentRange[1])
    : undefined

  // Determine handle state
  const handleState = slider.isDragging ? 'active' : 'default'

  const hasIcons = minIcon || maxIcon

  // Keyboard + assistive tech: each thumb is a `slider` (adjustable) with its
  // value on the DOM (aria-valuenow/min/max) and the arrow-key pattern.
  const { isFocusVisible, focusVisibleProps } = useFocusVisible()
  const [focusedHandle, setFocusedHandle] = useState<'single' | 'start' | 'end' | null>(null)
  const bigStep = Math.max(step, Math.round((max - min) / 10 / step) * step)

  const handleA11y = (handle: 'single' | 'start' | 'end', now: number) => {
    const nudge = (delta: number) => slider.setHandleValue(handle, now + delta)
    const name =
      handle === 'single'
        ? accessibilityLabel
        : `${accessibilityLabel ? `${accessibilityLabel} ` : ''}${handle === 'start' ? 'minimum' : 'maximum'}`
    return {
      accessibilityRole: 'adjustable' as const,
      accessibilityLabel: name,
      accessibilityValue: { min, max, now },
      'aria-valuemin': min,
      'aria-valuemax': max,
      'aria-valuenow': now,
      ...a11yState({ disabled: disabled || undefined }),
      accessibilityActions: [{ name: 'increment' as const }, { name: 'decrement' as const }],
      onAccessibilityAction: (e: { nativeEvent: { actionName: string } }) => {
        if (e.nativeEvent.actionName === 'increment') nudge(step)
        if (e.nativeEvent.actionName === 'decrement') nudge(-step)
      },
      ...(Platform.OS === 'web'
        ? {
            tabIndex: (disabled ? -1 : 0) as 0 | -1,
            onFocus: () => {
              focusVisibleProps.onFocus?.()
              setFocusedHandle(handle)
            },
            onBlur: () => {
              focusVisibleProps.onBlur?.()
              setFocusedHandle(null)
            },
            onKeyDown: (e: { key: string; preventDefault: () => void }) => {
              const map: Record<string, number | 'min' | 'max'> = {
                ArrowRight: step,
                ArrowUp: step,
                ArrowLeft: -step,
                ArrowDown: -step,
                PageUp: bigStep,
                PageDown: -bigStep,
                Home: 'min',
                End: 'max',
              }
              const move = map[e.key]
              if (move === undefined || disabled) return
              e.preventDefault()
              if (move === 'min') slider.setHandleValue(handle, min)
              else if (move === 'max') slider.setHandleValue(handle, max)
              else nudge(move)
            },
          }
        : {}),
    }
  }

  const ring = (handle: 'single' | 'start' | 'end') =>
    isFocusVisible && focusedHandle === handle && !disabled
      ? [focusRingStyle(theme, undefined, tokens), { borderRadius: handleHeight / 2 }]
      : null

  return (
    <View style={[styles.container, style]}>
      <View style={hasIcons ? styles.iconRow : undefined}>
        {minIcon && <View style={styles.iconContainer}>{minIcon}</View>}
        <View
          style={[
            hasIcons ? styles.trackContainerWithIcons : undefined,
            // The thumb is centred on the value, so at min and max half of it
            // hangs past the track. Inset the track by half a thumb so the
            // thumb stays inside the slider's own box and is not clipped by
            // a scroll view or card edge on iOS.
            { paddingHorizontal: halfHandle },
          ]}
        >
      <View
        ref={slider.trackRef}
        style={[styles.trackContainer, { height: Math.max(28, handleHeight + 8) }]}
        onLayout={slider.handleTrackLayout}
        {...(slider.trackPanResponder?.panHandlers ?? {})}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={slider.handleTrackPress}
          disabled={disabled || slider.isDragging}
          // The track row is 28px or the handle plus 8; slop takes it to 44, on a
          // touch browser too.
          {...hitTargetProps(Math.max(28, handleHeight + 8))}
        >
          <View style={[styles.trackPressArea, { pointerEvents: 'box-only' }]} />
        </Pressable>
        <SliderTrack
          value={slider.isRange ? undefined : slider.currentValue}
          range={slider.isRange ? slider.currentRange : undefined}
          min={min}
          max={max}
          color={color}
          disabled={disabled}
          style={trackStyle}
          fillStyle={fillStyle}
        />

        {/* Render handle(s) */}
        {slider.isRange ? (
          <>
            {/* Start handle */}
            <View
              style={[
                styles.handleContainer,
              noOutline,
                {
                  left: handleStartPosition,
                  marginTop: -halfHandle,
                  marginLeft: -halfHandle,
                },
              ]}
              {...handleA11y('start', slider.currentRange[0])}
              {...(slider.startHandlePanResponder?.panHandlers ?? {})}
              {...(Platform.OS === 'web'
                ? {
                    onMouseDown: (e: any) => slider.handleWebMouseDown(e, 'start'),
                  }
                : {})}
            >
              <SliderHandle
                state={slider.activeHandle === 'start' ? handleState : 'default'}
                color={color}
                disabled={disabled}
                style={StyleSheet.flatten([handleStyle, ring('start')])}
              />
              {actualIndicatorPosition !== 'none' && (
                <SliderTooltip
                  value={slider.currentRange[0]}
                  color={color}
                  position={actualIndicatorPosition}
                  style={tooltipStyle}
                />
              )}
            </View>

            {/* End handle */}
            <View
              style={[
                styles.handleContainer,
              noOutline,
                {
                  left: handleEndPosition,
                  marginTop: -halfHandle,
                  marginLeft: -halfHandle,
                },
              ]}
              {...handleA11y('end', slider.currentRange[1])}
              {...(slider.endHandlePanResponder?.panHandlers ?? {})}
              {...(Platform.OS === 'web'
                ? {
                    onMouseDown: (e: any) => slider.handleWebMouseDown(e, 'end'),
                  }
                : {})}
            >
              <SliderHandle
                state={slider.activeHandle === 'end' ? handleState : 'default'}
                color={color}
                disabled={disabled}
                style={StyleSheet.flatten([handleStyle, ring('end')])}
              />
              {actualIndicatorPosition !== 'none' && (
                <SliderTooltip
                  // Each thumb labels its own value; the end thumb used to
                  // print the whole range ("25-70") and wrap.
                  value={slider.currentRange[1]}
                  color={color}
                  position={actualIndicatorPosition}
                  style={tooltipStyle}
                />
              )}
            </View>
          </>
        ) : (
          <View
            style={[
              styles.handleContainer,
              noOutline,
              {
                left: handlePosition,
                marginTop: -halfHandle,
                marginLeft: -halfHandle,
              },
            ]}
            {...handleA11y('single', slider.currentValue)}
            {...(slider.singleHandlePanResponder?.panHandlers ?? {})}
            {...(Platform.OS === 'web'
              ? {
                  onMouseDown: (e: any) => slider.handleWebMouseDown(e, 'single'),
                }
              : {})}
          >
            <SliderHandle
              state={handleState}
              color={color}
              disabled={disabled}
              style={StyleSheet.flatten([handleStyle, ring('single')])}
            />
            {actualIndicatorPosition !== 'none' && (
              <SliderTooltip
                value={slider.currentValue}
                color={color}
                position={actualIndicatorPosition}
                style={tooltipStyle}
              />
            )}
          </View>
        )}
      </View>
        </View>
        {maxIcon && <View style={styles.iconContainer}>{maxIcon}</View>}
      </View>
    </View>
  )
}

// The thumb draws the family focus ring; the browser outline would sit on the
// (larger) handle container.
const noOutline = webStyle({ outlineStyle: 'none' })

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingVertical: 8, // Space for handle to extend above/below track
  },
  trackContainer: {
    position: 'relative',
    width: '100%',
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  handleContainer: {
    position: 'absolute',
    top: '50%',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  trackPressArea: {
    flex: 1,
    width: '100%',
  },
  iconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  trackContainerWithIcons: {
    flex: 1,
  },
})
