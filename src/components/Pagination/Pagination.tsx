/**
 * Pagination component
 * Navigation component for paginated content with multiple display variants
 *
 * @example
 * ```tsx
 * import { Pagination } from '@scaffald/ui'
 *
 * // Basic pagination
 * <Pagination totalPages={10} />
 *
 * // Controlled pagination
 * <Pagination
 *   totalPages={50}
 *   currentPage={currentPage}
 *   onPageChange={setCurrentPage}
 * />
 *
 * // Label variant with navigation text
 * <Pagination
 *   totalPages={20}
 *   type="label"
 *   showNavText
 *   showNavBorder
 * />
 *
 * // Square page buttons with custom sibling count
 * <Pagination
 *   totalPages={100}
 *   pageRadius="square"
 *   siblingCount={2}
 *   boundaryCount={2}
 * />
 * ```
 */

import { useState } from 'react'
import { View, Text, Pressable, StyleSheet } from 'react-native'
import type { ViewStyle } from 'react-native'
import { ChevronLeft, ChevronRight } from 'lucide-react-native'
import type { PaginationProps } from './Pagination.types'
import { generatePageItems } from './Pagination.utils'
import { useThemeContext } from '../../theme'
import { colors } from '../../tokens/colors'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { borderRadius, borderWidth } from '../../tokens/borders'
import {
  fontFamily,
  fontSize,
  fontWeight,
  lineHeight,
  maxFontSizeMultiplier,
} from '../../tokens/typography'
import { useControlScale } from '../../hooks/useControlScale'
import {
  focusRing,
  interactiveWebBase,
  tabularNums,
  useDataInteraction,
} from '../List/dataInteraction'

/**
 * Pagination reads the theme and speaks teal, the interactive accent (#983).
 * It used to carry a private violet (`#8b5cf6`, "from Figma") that appeared
 * nowhere else in the kit, and pinned every grey to the light palette.
 *
 * The current page is a quiet selected wash with a teal edge and teal figure —
 * the selected-state recipe the rest of the kit uses — rather than a solid
 * slab, so a table footer does not out-shout the table.
 */
function buttonColors(
  theme: ResolvedThemeMode,
  { active = false, disabled = false, hovered = false, pressed = false }
) {
  if (active) {
    return {
      bg: colors.bg[theme].selected,
      border: colors.border[theme].selected,
      fg: colors.text[theme].emphasis,
    }
  }
  return {
    bg: pressed ? colors.bg[theme].muted : hovered ? colors.bg[theme].subtle : 'transparent',
    border: 'transparent',
    fg: disabled ? colors.text[theme].disabled : colors.text[theme].secondary,
  }
}

/**
 * Internal component for navigation buttons (Previous/Next)
 */
interface PaginationNavButtonProps {
  direction: 'prev' | 'next'
  disabled: boolean
  onPress: () => void
  showText?: boolean
  showBorder?: boolean
  style?: ViewStyle
}

function PaginationNavButton({
  direction,
  disabled,
  onPress,
  showText = false,
  showBorder = false,
  style,
}: PaginationNavButtonProps) {
  const { theme } = useThemeContext()
  const { isHovered, isFocusVisible, interactiveProps } = useDataInteraction(disabled)

  const size = BUTTON_SIZE * useControlScale()

  const Icon = direction === 'prev' ? ChevronLeft : ChevronRight
  const label = direction === 'prev' ? 'Previous' : 'Next'

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      {...interactiveProps}
      style={({ pressed }) => {
        const c = buttonColors(theme, { disabled, hovered: isHovered, pressed: pressed && !disabled })
        return [
          styles.navButton,
          { height: size, minWidth: size },
          showText && (direction === 'prev' ? styles.navButtonTextPrev : styles.navButtonTextNext),
          { backgroundColor: c.bg },
          showBorder && {
            borderWidth: borderWidth.thin,
            borderColor: disabled ? colors.border[theme].disabled : colors.border[theme].default,
          },
          interactiveWebBase(disabled),
          isFocusVisible && focusRing(theme),
          style,
        ]
      }}
      accessibilityRole="button"
      accessibilityLabel={`${label} page`}
      accessibilityState={{ disabled }}
    >
      {direction === 'next' && showText && (
        <Text
          style={[styles.navButtonText, { color: buttonColors(theme, { disabled }).fg }]}
          maxFontSizeMultiplier={maxFontSizeMultiplier.control}
        >
          {label}
        </Text>
      )}
      <Icon
        size={16}
        strokeWidth={2}
        color={disabled ? colors.icon[theme].disabled : colors.icon[theme].subtle}
      />
      {direction === 'prev' && showText && (
        <Text
          style={[styles.navButtonText, { color: buttonColors(theme, { disabled }).fg }]}
          maxFontSizeMultiplier={maxFontSizeMultiplier.control}
        >
          {label}
        </Text>
      )}
    </Pressable>
  )
}

/**
 * Internal component for page number buttons
 */
interface PaginationPageButtonProps {
  page: number
  active: boolean
  disabled: boolean
  radius: 'square' | 'rounded'
  onPress: () => void
  style?: ViewStyle
}

function PaginationPageButton({
  page,
  active,
  disabled,
  radius,
  onPress,
  style,
}: PaginationPageButtonProps) {
  const { theme } = useThemeContext()
  const { isHovered, isFocusVisible, interactiveProps } = useDataInteraction(disabled)
  const size = BUTTON_SIZE * useControlScale()

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      {...interactiveProps}
      style={({ pressed }) => {
        const c = buttonColors(theme, {
          active,
          disabled,
          hovered: isHovered,
          pressed: pressed && !disabled,
        })
        return [
          styles.pageButton,
          {
            height: size,
            minWidth: size,
            borderRadius: radius === 'square' ? borderRadius.l : borderRadius.max,
            backgroundColor: c.bg,
            borderColor: c.border,
          },
          interactiveWebBase(disabled),
          isFocusVisible && focusRing(theme),
          style,
        ]
      }}
      accessibilityRole="button"
      accessibilityLabel={`Page ${page}`}
      accessibilityState={{ selected: active, disabled }}
      {...(active && { 'aria-current': 'page' })}
    >
      <Text
        maxFontSizeMultiplier={maxFontSizeMultiplier.control}
        style={[
          styles.pageButtonText,
          {
            color: buttonColors(theme, { active, disabled }).fg,
            fontWeight: active ? fontWeight.semibold : fontWeight.medium,
          },
        ]}
      >
        {page}
      </Text>
    </Pressable>
  )
}

/**
 * Main Pagination component
 */
export function Pagination({
  totalPages,
  currentPage,
  defaultPage = 1,
  onPageChange,
  type = 'numbers',
  position = 'center',
  pageRadius = 'square',
  showNavText = false,
  showNavBorder = false,
  siblingCount = 1,
  boundaryCount = 1,
  disabled = false,
  style,
  pageButtonStyle,
  navButtonStyle,
}: PaginationProps) {
  const controlScale = useControlScale()
  // Controlled/uncontrolled state pattern
  const [internalPage, setInternalPage] = useState(defaultPage)
  const currentPageValue = currentPage !== undefined ? currentPage : internalPage

  const { theme } = useThemeContext()

  // Handle page change
  const handlePageChange = (page: number) => {
    // Validate page range
    if (page < 1 || page > totalPages || disabled) return

    // Update internal state if uncontrolled
    if (currentPage === undefined) {
      setInternalPage(page)
    }

    // Call onChange handler
    onPageChange?.(page)
  }

  // Generate page items with ellipsis
  const pageItems = generatePageItems(currentPageValue, totalPages, siblingCount, boundaryCount)

  // Determine container alignment style
  const getPositionStyle = (): ViewStyle => {
    switch (position) {
      case 'left':
        return { alignSelf: 'flex-start' }
      case 'right':
        return { alignSelf: 'flex-end' }
      default:
        return { alignSelf: 'center' }
    }
  }

  const labelTextColor = disabled ? colors.text[theme].disabled : colors.text[theme].secondary
  const ellipsisTextColor = colors.text[theme].tertiary

  return (
    <View
      style={[styles.container, getPositionStyle(), style]}
      role="navigation"
      accessibilityLabel="Pagination"
    >
      {type === 'numbers' ? (
        <View style={styles.numbersContainer}>
          {/* Previous button */}
          <PaginationNavButton
            direction="prev"
            disabled={currentPageValue === 1 || disabled}
            onPress={() => handlePageChange(currentPageValue - 1)}
            showText={showNavText}
            showBorder={showNavBorder}
            style={navButtonStyle}
          />

          {/* Page number buttons */}
          {pageItems.map((item, index, array) => {
            // For ellipsis, create a stable key based on adjacent page numbers
            if (item === 'ellipsis') {
              const prevItem = array[index - 1]
              const nextItem = array[index + 1]
              const ellipsisKey = `ellipsis-${prevItem}-${nextItem}`

              return (
                <View
                  key={ellipsisKey}
                  style={[styles.ellipsis, { height: BUTTON_SIZE * controlScale }]}
                  aria-hidden
                >
                  <Text
                    style={[styles.ellipsisText, { color: ellipsisTextColor }]}
                    maxFontSizeMultiplier={maxFontSizeMultiplier.control}
                  >
                    …
                  </Text>
                </View>
              )
            }

            return (
              <PaginationPageButton
                key={item}
                page={item}
                active={item === currentPageValue}
                disabled={disabled}
                radius={pageRadius}
                onPress={() => handlePageChange(item)}
                style={pageButtonStyle}
              />
            )
          })}

          {/* Next button */}
          <PaginationNavButton
            direction="next"
            disabled={currentPageValue === totalPages || disabled}
            onPress={() => handlePageChange(currentPageValue + 1)}
            showText={showNavText}
            showBorder={showNavBorder}
            style={navButtonStyle}
          />
        </View>
      ) : (
        <View style={styles.labelContainer}>
          {/* Previous button */}
          <PaginationNavButton
            direction="prev"
            disabled={currentPageValue === 1 || disabled}
            onPress={() => handlePageChange(currentPageValue - 1)}
            showText={showNavText}
            showBorder={showNavBorder}
            style={navButtonStyle}
          />

          {/* Label */}
          <Text
            maxFontSizeMultiplier={maxFontSizeMultiplier.control}
            style={[styles.label, { color: labelTextColor }]}
            accessibilityLiveRegion="polite"
            aria-live="polite"
          >
            Page {currentPageValue} of {totalPages}
          </Text>

          {/* Next button */}
          <PaginationNavButton
            direction="next"
            disabled={currentPageValue === totalPages || disabled}
            onPress={() => handlePageChange(currentPageValue + 1)}
            showText={showNavText}
            showBorder={showNavBorder}
            style={navButtonStyle}
          />
        </View>
      )}
    </View>
  )
}

/** 32px targets: the kit's compact control height, on the 4px grid. */
const BUTTON_SIZE = 32

const styles = StyleSheet.create({
  container: {
    // Position is dynamic via getPositionStyle()
  },
  numbersContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[12],
  },

  // Navigation buttons
  navButton: {
    height: BUTTON_SIZE,
    minWidth: BUTTON_SIZE,
    paddingHorizontal: spacing[8],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[4],
    borderRadius: borderRadius.l,
  },
  // With a label the chevron sits on the outer edge; trim that side so the
  // glyph and the text are optically centred in the button.
  navButtonTextPrev: { paddingLeft: spacing[6], paddingRight: spacing[10] },
  navButtonTextNext: { paddingLeft: spacing[10], paddingRight: spacing[6] },
  navButtonText: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.sm,
  },

  // Page buttons
  pageButton: {
    height: BUTTON_SIZE,
    minWidth: BUTTON_SIZE,
    paddingHorizontal: spacing[6],
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: borderWidth.thin,
    borderColor: 'transparent',
  },
  pageButtonText: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    ...tabularNums,
  },

  // Ellipsis
  ellipsis: {
    width: BUTTON_SIZE - spacing[8],
    height: BUTTON_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ellipsisText: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.sm,
  },

  // Label type
  label: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.sm,
    ...tabularNums,
  },
})
