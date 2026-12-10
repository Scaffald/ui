/**
 * SearchSelect component
 * Searchable dropdown with filtering
 *
 * @example
 * ```tsx
 * import { SearchSelect } from '@scaffald/ui'
 *
 * const options = [
 *   { value: 'us', label: 'United States' },
 *   { value: 'uk', label: 'United Kingdom' },
 *   { value: 'ca', label: 'Canada' },
 * ]
 *
 * <SearchSelect
 *   options={options}
 *   value={selected}
 *   onChange={setSelected}
 *   placeholder="Select country"
 *   searchable
 * />
 * ```
 */

import { useId, useMemo, useRef, useState } from 'react'
import {
  View,
  TextInput,
  Pressable,
  StyleSheet,
  Platform,
  Text as RNText,
  ActivityIndicator,
  type ViewStyle,
} from 'react-native'
import { Check, ChevronDown, X } from 'lucide-react-native'
import type { SearchSelectProps, SearchSelectOption } from './SearchSelect.types'
import { useThemeContext } from '../../theme'
import { useStyles } from '../../hooks'
import { useSearchSelect } from './useSearchSelect'
import type { Theme } from '../../theme/createTheme'
import { spacing } from '../../tokens/spacing'
import { fontWeight } from '../../tokens/typography'
import { Text } from '../Typography'
import { Spinner } from '../Spinner'
import { webStyle } from '../../utils/webStyles'
import { InputLabel } from '../Input/InputLabel'
import { HelperText } from '../HelperText'
import {
  fieldStackGap,
  getFieldBoxStyle,
  getFieldPalette,
  getFieldSizes,
  getFieldTextStyle,
  type FieldSize,
} from '../Input/field'
import { usePhoneInputText } from '../Input/usePhoneInputText'
import { AnchoredOverlay, useListboxNavigation } from '../AnchoredOverlay'
import type { ListboxOptionProps } from '../AnchoredOverlay'
import { hitTargetProps } from '../../accessibility/hitTarget'

// ============================================================================
// SearchSelect Component
// ============================================================================

export function SearchSelect({
  options,
  value,
  onChange,
  placeholder = 'Select...',
  searchPlaceholder = 'Search...',
  multiple = false,
  searchable = true,
  clearable = true,
  disabled = false,
  error = false,
  size = 'md',
  label,
  helperText,
  errorMessage,
  noResultsText = 'No results found',
  loadingText = 'Loading...',
  loading = false,
  maxDropdownHeight = 300,
  filterFunction,
  renderOption,
  style,
  testID,
}: SearchSelectProps) {
  const { theme, tokens } = useThemeContext()
  const phoneInputText = usePhoneInputText()

  const select = useSearchSelect({
    options,
    value,
    onChange,
    multiple,
    searchable,
    disabled,
    filterFunction,
  })

  const hasError = error || !!errorMessage
  const [hovered, setHovered] = useState(false)
  const styles = useStyles(getStyles, [theme, size, disabled, hasError, select.isOpen, hovered, tokens] as const)
  const palette = getFieldPalette(theme, tokens)
  const iconSize = getFieldSizes(tokens)[size].iconSize
  const triggerRef = useRef<View>(null)
  const listboxId = `search-select-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`

  // Options in the order they are drawn, for arrow-key navigation.
  const flatOptions = useMemo(
    () => [
      ...select.groupedOptions.ungrouped,
      ...Object.values(select.groupedOptions.groups).flat(),
    ],
    [select.groupedOptions]
  )
  const showOptions = !loading && flatOptions.length > 0
  const nav = useListboxNavigation({
    id: listboxId,
    itemCount: showOptions ? flatOptions.length : 0,
    open: select.isOpen,
    onSelectIndex: (index) => {
      const option = flatOptions[index]
      if (option && !option.disabled) select.handleSelect(option.value)
    },
    onClose: select.handleClose,
  })
  const optionIndex = (option: SearchSelectOption) => flatOptions.indexOf(option)

  return (
    <View style={[styles.container, style]} testID={testID}>
      {label && <InputLabel type={disabled ? 'disabled' : 'default'}>{label}</InputLabel>}

      {/* Trigger */}
      <Pressable
        ref={triggerRef}
        style={styles.trigger}
        onPress={select.handleToggle}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ expanded: select.isOpen, disabled }}
        aria-haspopup="listbox"
        aria-invalid={hasError || undefined}
        {...(Platform.OS === 'web' && !disabled
          ? ({
              onHoverIn: () => setHovered(true),
              onHoverOut: () => setHovered(false),
            } as object)
          : {})}
      >
        {select.isOpen && searchable ? (
          <TextInput
            ref={select.inputRef}
            style={[styles.searchInput, phoneInputText]}
            value={select.searchQuery}
            onChangeText={select.setSearchQuery}
            placeholder={searchPlaceholder}
            placeholderTextColor={palette.placeholder}
            autoFocus
            {...nav.inputProps}
          />
        ) : (
          <RNText
            style={
              select.displayText ? styles.displayText : [styles.displayText, styles.placeholder]
            }
            numberOfLines={1}
          >
            {select.displayText || placeholder}
          </RNText>
        )}

        <View style={styles.icons}>
          {clearable && select.selectedValues.length > 0 && !disabled && (
            <Pressable
              onPress={select.handleClear}
              {...hitTargetProps(20, 20)}
              accessibilityRole="button"
              accessibilityLabel="Clear selection"
              style={({ pressed }) => [styles.clearButton, pressed && styles.clearButtonPressed]}
            >
              <X size={iconSize - 2} color={palette.icon} />
            </Pressable>
          )}
          {loading && (
            <ActivityIndicator size="small" color={palette.icon} accessibilityLabel={loadingText} />
          )}
          <View style={[styles.chevron, select.isOpen && styles.chevronOpen]}>
            <ChevronDown size={iconSize} color={disabled ? palette.iconDisabled : palette.icon} />
          </View>
        </View>
      </Pressable>

      {/* Dropdown — portalled above the page on web (AnchoredOverlay) */}
      <AnchoredOverlay
        anchorRef={triggerRef}
        open={select.isOpen}
        onRequestClose={select.handleClose}
        maxHeight={maxDropdownHeight}
        {...nav.listboxProps}
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <Spinner size="sm" />
            <Text size="sm" color="secondary">
              {loadingText}
            </Text>
          </View>
        ) : select.filteredOptions.length === 0 ? (
          <View style={styles.noResults}>
            <Text size="sm" color="secondary">
              {noResultsText}
            </Text>
          </View>
        ) : (
          <>
            {/* Ungrouped options */}
            {select.groupedOptions.ungrouped.map((option) => (
              <OptionItem
                key={option.value}
                option={option}
                isSelected={select.selectedValues.includes(option.value)}
                isActive={nav.activeIndex === optionIndex(option)}
                optionProps={nav.getOptionProps(
                  optionIndex(option),
                  select.selectedValues.includes(option.value)
                )}
                onSelect={select.handleSelect}
                theme={theme}
                multiple={multiple}
                renderOption={renderOption}
              />
            ))}

            {/* Grouped options */}
            {Object.entries(select.groupedOptions.groups).map(([group, groupOptions]) => (
              <View key={group}>
                <View style={styles.groupHeader}>
                  <Text size="xs" weight="medium" color="secondary">
                    {group}
                  </Text>
                </View>
                {groupOptions.map((option) => (
                  <OptionItem
                    key={option.value}
                    option={option}
                    isSelected={select.selectedValues.includes(option.value)}
                    isActive={nav.activeIndex === optionIndex(option)}
                    optionProps={nav.getOptionProps(
                      optionIndex(option),
                      select.selectedValues.includes(option.value)
                    )}
                    onSelect={select.handleSelect}
                    theme={theme}
                    multiple={multiple}
                    renderOption={renderOption}
                  />
                ))}
              </View>
            ))}
          </>
        )}
      </AnchoredOverlay>

      {/* Helper/Error text */}
      {(errorMessage || helperText) && (
        <HelperText
          type={errorMessage ? 'error' : disabled ? 'disabled' : 'default'}
          showIcon={!!errorMessage}
        >
          {errorMessage || helperText || ''}
        </HelperText>
      )}
    </View>
  )
}

// ============================================================================
// OptionItem Component
// ============================================================================

interface OptionItemProps {
  option: SearchSelectOption
  isSelected: boolean
  /** Highlighted by the keyboard. */
  isActive?: boolean
  optionProps?: ListboxOptionProps
  onSelect: (value: string) => void
  theme: 'light' | 'dark'
  multiple: boolean
  renderOption?: (option: SearchSelectOption, isSelected: boolean) => React.ReactNode
}

function OptionItem({
  option,
  isSelected,
  isActive = false,
  optionProps,
  onSelect,
  theme,
  multiple,
  renderOption,
}: OptionItemProps) {
  const { tokens } = useThemeContext()
  const { colors } = tokens
  const styles = useStyles(getOptionStyles, [theme, isSelected, option.disabled, tokens] as const)
  const rowStyle = [styles.option, isActive && !isSelected && styles.optionActive]
  // In a multi-select each option is a toggle: say so to assistive tech.
  const checkedProps =
    multiple && Platform.OS === 'web' ? ({ 'aria-checked': isSelected } as object) : null

  if (renderOption) {
    return (
      <Pressable
        {...optionProps}
        {...checkedProps}
        style={rowStyle}
        onPress={() => !option.disabled && onSelect(option.value)}
        disabled={option.disabled}
      >
        {renderOption(option, isSelected)}
      </Pressable>
    )
  }

  return (
    <Pressable
      {...optionProps}
      {...checkedProps}
      style={rowStyle}
      onPress={() => !option.disabled && onSelect(option.value)}
      disabled={option.disabled}
    >
      <View style={styles.optionContent}>
        {option.icon && <View style={styles.optionIcon}>{option.icon}</View>}
        <View style={styles.optionText}>
          <Text
            style={
              option.disabled
                ? styles.optionLabelDisabled
                : isSelected
                  ? styles.optionLabelSelected
                  : undefined
            }
          >
            {option.label}
          </Text>
          {option.description && (
            <Text size="xs" color="secondary">
              {option.description}
            </Text>
          )}
        </View>
      </View>
      {isSelected && (
        <View style={styles.checkmark}>
          <Check size={16} strokeWidth={2.25} color={colors.fg[theme].selected} />
        </View>
      )}
    </Pressable>
  )
}

// ============================================================================
// Styles
// ============================================================================

function getStyles(
  theme: 'light' | 'dark',
  size: FieldSize,
  disabled: boolean,
  hasError: boolean,
  isOpen: boolean,
  hovered: boolean,
  tokens: Theme
) {
  const { colors, borderRadius } = tokens
  const palette = getFieldPalette(theme, tokens)
  const text = getFieldTextStyle(theme, size, {}, tokens)

  return StyleSheet.create({
    container: {
      position: 'relative',
      gap: fieldStackGap,
    },
    label: {},
    trigger: {
      ...getFieldBoxStyle(theme, size, {
        focused: isOpen,
        hovered,
        error: hasError,
        disabled,
      }, {}, tokens),
      // Web keeps the exact height so the trigger does not move when the
      // value swaps for the search input. Native relies on the box's
      // `minHeight`, so the value still fits at a large text size (#1580).
      ...(Platform.OS === 'web' ? { height: getFieldSizes(tokens)[size].height } : null),
      justifyContent: 'space-between',
      ...webStyle({ cursor: disabled ? 'not-allowed' : 'pointer', outlineStyle: 'none' }),
    } as ViewStyle,
    searchInput: {
      ...text,
      // One-line native field: see the note in Input.styles.ts.
      ...(Platform.OS !== 'web' ? { lineHeight: undefined } : null),
      flex: 1,
      alignSelf: 'stretch',
      padding: 0,
      ...webStyle({ outlineStyle: 'none' }),
    },
    displayText: {
      ...text,
      flex: 1,
      color: disabled ? palette.textDisabled : palette.text,
    },
    placeholder: {
      color: disabled ? palette.textDisabled : palette.placeholder,
    },
    icons: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing[4],
    },
    clearButton: {
      width: 20,
      height: 20,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: borderRadius.m,
    },
    clearButtonPressed: {
      backgroundColor: colors.bg[theme].muted,
    },
    clearIcon: {},
    chevron: {
      ...webStyle({ transition: 'transform 150ms ease-out' }),
    },
    chevronOpen: {
      transform: [{ rotate: '180deg' }],
    },
    loadingContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing[8],
      padding: spacing[16],
    },
    noResults: {
      padding: spacing[16],
      alignItems: 'center',
    },
    groupHeader: {
      paddingHorizontal: spacing[12],
      paddingTop: spacing[8],
      paddingBottom: spacing[4],
    },
    helperText: {},
  })
}

function getOptionStyles(
  theme: 'light' | 'dark',
  isSelected: boolean,
  disabled: boolean | undefined,
  { colors }: Theme
) {
  return StyleSheet.create({
    option: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: 36,
      paddingHorizontal: spacing[12],
      paddingVertical: spacing[8],
      backgroundColor: isSelected ? colors.bg[theme].selected : 'transparent',
      opacity: disabled ? 0.5 : 1,
      ...webStyle({ cursor: disabled ? 'not-allowed' : 'pointer' }),
    },
    optionActive: {
      backgroundColor: colors.bg[theme].muted,
    },
    optionContent: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    optionIcon: {
      marginRight: spacing[8],
    },
    optionText: {
      flex: 1,
    },
    optionLabelDisabled: {
      color: colors.text[theme].disabled,
    },
    optionLabelSelected: {
      color: colors.text[theme].emphasis,
      fontWeight: fontWeight.medium,
    },
    checkmark: {
      marginLeft: spacing[8],
    },
  })
}
