/**
 * ToolbarSearchBar — iOS 26 glassmorphic search bar
 *
 * A search input with glass background, search icon, optional microphone,
 * and clear button. Used inside toolbars and search accessories.
 *
 * @example
 * ```tsx
 * <ToolbarSearchBar
 *   value={query}
 *   onChangeText={setQuery}
 *   placeholder="Search"
 * />
 * ```
 */

import { useState, useRef, useCallback, useEffect } from 'react'
import type React from 'react'
import { View, TextInput, Pressable, Platform } from 'react-native'
import { Search, X, Mic } from 'lucide-react-native'
import { colors } from '../../tokens/colors'
import type { ToolbarSearchBarProps } from './ToolbarSearchBar.types'
import { getToolbarSearchBarStyles } from './ToolbarSearchBar.styles'
import { useStyles, useControlScale } from '../../hooks'
import { usePhoneInputText } from '../Input/usePhoneInputText'
import { maxFontSizeMultiplier } from '../../tokens/typography'
import { useThemeContext } from '../../theme'

/** Just past the Sheet's 300ms open animation. */
const AUTO_FOCUS_DELAY = 350

export function ToolbarSearchBar({
  value = '',
  onChangeText,
  placeholder = 'Search',
  onFocus,
  onBlur,
  onCancel,
  showMicrophone = true,
  showClear = true,
  active,
  autoFocus = false,
  style,
  testID,
}: ToolbarSearchBarProps): React.ReactElement {
  const { theme } = useThemeContext()
  const phoneInputText = usePhoneInputText()
  const inputRef = useRef<TextInput>(null)
  const [isFocused, setIsFocused] = useState(false)

  // Focus on mount, a beat late. The field's usual host is a Sheet, and a
  // focus call made while the sheet is still sliding in is dropped on web
  // (the modal layer takes focus back) and opens the keyboard under a moving
  // panel on a phone. `autoFocus` on the TextInput fires too early for both.
  useEffect(() => {
    if (!autoFocus) return
    const timer = setTimeout(() => inputRef.current?.focus(), AUTO_FOCUS_DELAY)
    return () => clearTimeout(timer)
  }, [autoFocus])
  const [isHovered, setIsHovered] = useState(false)
  // A one-line field in a toolbar: its text stops at the control ceiling and
  // the box grows with it, or the value is cut off at large text sizes.
  const controlScale = useControlScale()
  const styles = useStyles(getToolbarSearchBarStyles, [theme, isFocused, isHovered, controlScale] as const)

  const _isActive = active ?? isFocused
  const hasValue = value.length > 0

  const handleFocus = useCallback(() => {
    setIsFocused(true)
    onFocus?.()
  }, [onFocus])

  const handleBlur = useCallback(() => {
    setIsFocused(false)
    onBlur?.()
  }, [onBlur])

  const handleClear = useCallback(() => {
    onChangeText?.('')
    inputRef.current?.focus()
  }, [onChangeText])

  return (
    <View
      style={[styles.container, style]}
      testID={testID}
      {...(Platform.OS === 'web'
        ? ({
            onMouseEnter: () => setIsHovered(true),
            onMouseLeave: () => setIsHovered(false),
          } as object)
        : {})}
    >
      <View style={styles.row}>
        {/* Search icon */}
        <View style={styles.searchIcon}>
          <Search size={16} color={styles.iconColor} />
        </View>

        {/* Text input */}
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={styles.placeholderColor}
          maxFontSizeMultiplier={maxFontSizeMultiplier.control}
          style={[styles.input, phoneInputText]}
          onFocus={handleFocus}
          onBlur={handleBlur}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          accessibilityRole="search"
          accessibilityLabel={placeholder}
        />

        {/* Trailing icons */}
        <View style={styles.trailingIcons}>
          {showClear && hasValue && (
            <Pressable
              style={({ pressed }) => [
                styles.iconButton,
                pressed && { backgroundColor: colors.bg[theme].muted },
              ]}
              onPress={handleClear}
              accessibilityLabel="Clear search"
              accessibilityRole="button"
            >
              <X size={14} color={styles.iconColor} />
            </Pressable>
          )}

          {showMicrophone && !hasValue && (
            <View style={styles.iconButton} accessibilityElementsHidden importantForAccessibility="no">
              <Mic size={16} color={styles.iconColor} />
            </View>
          )}
        </View>
      </View>
    </View>
  )
}
