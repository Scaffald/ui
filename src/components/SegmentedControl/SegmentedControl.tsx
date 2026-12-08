/**
 * SegmentedControl — a bordered box of options, one of which is chosen.
 *
 * The SCF prototype's `.seg`: hairline border, hairline between options, the
 * chosen one marked by an inset accent ring and accent text. No thumb, no
 * animation — the choice reads from the ring.
 *
 * @example
 * ```tsx
 * const [selected, setSelected] = useState(0)
 * <SegmentedControl
 *   segments={['Day', 'Week', 'Month']}
 *   selectedIndex={selected}
 *   onSelectionChange={setSelected}
 * />
 * ```
 */

import type React from 'react'
import { useRef, useState } from 'react'
import { Platform, Pressable, View } from 'react-native'
import { Text } from '../Typography'
import type { SegmentedControlProps } from './SegmentedControl.types'
import { getSegmentedControlStyles } from './SegmentedControl.styles'
import { useStyles } from '../../hooks'
import { useThemeContext } from '../../theme'
import { maxFontSizeMultiplier } from '../../tokens/typography'
import { a11yState } from '../../accessibility/a11yState'
import { hitSlopFor } from '../../accessibility/hitTarget'
import { controlWebBase } from '../Button/interaction'
import { useFocusVisible } from '../../platform/web/useFocusVisible'

/** A segment is 32px tall at its smallest and takes a 44pt touch (#1540). */
const SEGMENT_HIT_SLOP = hitSlopFor(32)

export function SegmentedControl({
  segments,
  selectedIndex,
  onSelectionChange,
  disabled = false,
  style,
  testID,
}: SegmentedControlProps): React.ReactElement {
  const { theme } = useThemeContext()
  const styles = useStyles(getSegmentedControlStyles, [theme] as const)
  const refs = useRef<Array<View | null>>([])
  const { isFocusVisible, focusVisibleProps } = useFocusVisible()
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null)

  // Tablist keyboard pattern (web): one tab stop, the arrows move the choice.
  const handleKeyDown = (index: number) => (e: { key: string; preventDefault: () => void }) => {
    if (disabled || segments.length === 0) return
    let next: number | null = null
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (index + 1) % segments.length
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (index - 1 + segments.length) % segments.length
    if (e.key === 'Home') next = 0
    if (e.key === 'End') next = segments.length - 1
    if (next === null) return
    e.preventDefault()
    onSelectionChange(next)
    ;(refs.current[next] as unknown as { focus?: () => void } | null)?.focus?.()
  }

  return (
    <View
      style={[styles.container, disabled && { opacity: 0.5 }, style]}
      testID={testID}
      accessibilityRole="tablist"
    >
      {segments.map((label, index) => {
        const isSelected = index === selectedIndex
        const webProps =
          Platform.OS === 'web'
            ? {
                onKeyDown: handleKeyDown(index),
                tabIndex: (isSelected || (selectedIndex < 0 && index === 0) ? 0 : -1) as 0 | -1,
                onFocus: () => {
                  focusVisibleProps.onFocus?.()
                  setFocusedIndex(index)
                },
                onBlur: () => {
                  focusVisibleProps.onBlur?.()
                  setFocusedIndex(null)
                },
              }
            : {}
        return (
          <Pressable
            key={`${label}-${index}`}
            hitSlop={SEGMENT_HIT_SLOP}
            ref={(node) => {
              refs.current[index] = node
            }}
            style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
              styles.segment,
              controlWebBase(disabled),
              index > 0 && styles.segmentDivider,
              hovered && !isSelected && !disabled && styles.segmentHovered,
              pressed && !isSelected && !disabled && styles.segmentPressed,
              isFocusVisible && focusedIndex === index && !disabled && styles.segmentFocused,
            ]}
            onPress={() => !disabled && onSelectionChange(index)}
            disabled={disabled}
            accessibilityRole="tab"
            {...a11yState({ selected: isSelected, disabled })}
            accessibilityLabel={label}
            {...webProps}
          >
            {isSelected ? <View pointerEvents="none" style={styles.ring} /> : null}
            <Text
              style={isSelected ? styles.selectedLabel : styles.label}
              numberOfLines={1}
              maxFontSizeMultiplier={maxFontSizeMultiplier.control}
            >
              {label}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}
