/**
 * CarouselPager — small primitives for in-widget carousel controls.
 *
 * Provides two composable pieces used by widgets that page through a small
 * collection of cards:
 *   - <CarouselArrows />  Prev/Next chevron buttons (typically in header row)
 *   - <CarouselDots />    Dot indicator row (typically in footer row)
 *
 * Sizing and spacing are fixed so every widget using them looks identical.
 *
 * @example
 * ```tsx
 * <Row justify="space-between" align="center">
 *   <Text>My widget</Text>
 *   <CarouselArrows
 *     canPrev={index > 0}
 *     canNext={index < cards.length - 1}
 *     onPrev={() => setIndex(index - 1)}
 *     onNext={() => setIndex(index + 1)}
 *   />
 * </Row>
 * ...
 * <CarouselDots count={cards.length} activeIndex={index} onDotPress={setIndex} />
 * ```
 */

import { ChevronLeft, ChevronRight } from 'lucide-react-native'
import { Pressable, View } from 'react-native'
import { useThemeContext } from '../../theme'
import { focusRing, interactiveWebBase, useDataInteraction } from '../List/dataInteraction'
import { hitSlopProps } from '../../accessibility/hitTarget'

const ARROW_ICON_SIZE = 16
const ARROW_HIT_SLOP = 8
const ARROW_PADDING = 6
const ARROW_GAP = 4
const DOT_SIZE = 6
const DOT_GAP = 6

export interface CarouselArrowsProps {
  onPrev: () => void
  onNext: () => void
  /** If false, prev arrow dims and ignores presses. Defaults to true. */
  canPrev?: boolean
  /** If false, next arrow dims and ignores presses. Defaults to true. */
  canNext?: boolean
  /** Override icon color. Defaults to current theme's default icon color. */
  color?: string
  /** Accessible name of the previous button. Defaults to "Previous". */
  prevLabel?: string
  /** Accessible name of the next button. Defaults to "Next". */
  nextLabel?: string
}

function ArrowButton({
  onPress,
  enabled,
  label,
  color,
  direction,
}: {
  onPress: () => void
  enabled: boolean
  label: string
  color?: string
  direction: 'prev' | 'next'
}) {
  const { theme, tokens } = useThemeContext()
  const { colors, borderRadius } = tokens
  const { isHovered, isFocusVisible, interactiveProps } = useDataInteraction(!enabled)
  const ink = !enabled ? colors.icon[theme].disabled : (color ?? colors.icon[theme].default)
  const Icon = direction === 'prev' ? ChevronLeft : ChevronRight
  return (
    <Pressable
      onPress={onPress}
      disabled={!enabled}
      {...hitSlopProps(ARROW_HIT_SLOP)}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !enabled }}
      aria-disabled={!enabled}
      {...interactiveProps}
      style={({ pressed }) => [
        {
          padding: ARROW_PADDING,
          borderRadius: borderRadius.l,
          backgroundColor: !enabled
            ? 'transparent'
            : pressed
              ? colors.bg[theme].muted
              : isHovered
                ? colors.bg[theme].subtle
                : 'transparent',
        },
        interactiveWebBase(!enabled),
        isFocusVisible ? focusRing(theme, undefined, tokens) : null,
      ]}
    >
      <Icon size={ARROW_ICON_SIZE} color={ink} />
    </Pressable>
  )
}

export function CarouselArrows({
  onPrev,
  onNext,
  canPrev = true,
  canNext = true,
  color,
  prevLabel = 'Previous',
  nextLabel = 'Next',
}: CarouselArrowsProps) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: ARROW_GAP }}>
      <ArrowButton onPress={onPrev} enabled={canPrev} label={prevLabel} color={color} direction="prev" />
      <ArrowButton onPress={onNext} enabled={canNext} label={nextLabel} color={color} direction="next" />
    </View>
  )
}

export interface CarouselDotsProps {
  count: number
  activeIndex: number
  onDotPress?: (index: number) => void
  /** Active dot color. Defaults to the theme's teal accent. */
  activeColor?: string
  /** Inactive dot color. Defaults to border.default */
  inactiveColor?: string
}

function Dot({
  index,
  count,
  active,
  onPress,
  on,
  off,
}: {
  index: number
  count: number
  active: boolean
  onPress?: (index: number) => void
  on: string
  off: string
}) {
  const { theme, tokens } = useThemeContext()
  const { isFocusVisible, interactiveProps } = useDataInteraction(!onPress)
  return (
    <Pressable
      onPress={onPress ? () => onPress(index) : undefined}
      disabled={!onPress}
      {...hitSlopProps(6)}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${index + 1} of ${count}`}
      accessibilityState={{ selected: active }}
      aria-current={active ? 'true' : undefined}
      {...interactiveProps}
      style={[
        {
          width: DOT_SIZE,
          height: DOT_SIZE,
          borderRadius: DOT_SIZE / 2,
          backgroundColor: active ? on : off,
        },
        onPress ? interactiveWebBase(false) : null,
        isFocusVisible ? focusRing(theme, undefined, tokens) : null,
      ]}
    />
  )
}

export function CarouselDots({
  count,
  activeIndex,
  onDotPress,
  activeColor,
  inactiveColor,
}: CarouselDotsProps) {
  const { theme, tokens } = useThemeContext()
  const { colors } = tokens
  const on = activeColor ?? (theme === 'dark' ? colors.primary[300] : colors.primary[500])
  const off = inactiveColor ?? colors.border[theme].default

  return (
    <View
      style={{ flexDirection: 'row', alignItems: 'center', gap: DOT_GAP }}
      accessibilityLabel={`Page ${activeIndex + 1} of ${count}`}
    >
      {Array.from({ length: count }, (_, i) => i).map((i) => (
        <Dot
          key={`dot-${i}`}
          index={i}
          count={count}
          active={i === activeIndex}
          onPress={onDotPress}
          on={on}
          off={off}
        />
      ))}
    </View>
  )
}
