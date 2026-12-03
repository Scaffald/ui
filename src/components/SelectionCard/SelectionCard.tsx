/**
 * SelectionCard component
 * Clickable card with embedded selection controls (Checkbox, Radio, or Toggle)
 *
 * @example
 * ```tsx
 * import { SelectionCard } from '@scaffald/ui'
 *
 * // Basic checkbox card
 * <SelectionCard
 *   type="checkbox"
 *   title="Express Shipping"
 *   description="Fast shipping for additional $29"
 *   selected={isSelected}
 *   onChange={setIsSelected}
 * />
 *
 * // Radio card with custom icon
 * <SelectionCard
 *   type="radio"
 *   title="Standard Shipping"
 *   description="Delivery in 5-7 business days"
 *   selected={selectedOption === 'standard'}
 *   onChange={() => setSelectedOption('standard')}
 *   icon={TruckIcon}
 * />
 *
 * // Toggle card with avatar
 * <SelectionCard
 *   type="toggle"
 *   title="Enable Notifications"
 *   leadingContent={<Avatar />}
 *   selected={notificationsEnabled}
 *   onChange={setNotificationsEnabled}
 * />
 * ```
 */

import { useState, useMemo } from 'react'
import { View, Pressable, Text, StyleSheet, Platform, type ViewStyle } from 'react-native'
import { colors } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { borderRadius } from '../../tokens/borders'
import { typography } from '../../tokens/typography'
import type { SelectionCardProps } from './SelectionCard.types'
import { Checkbox } from '../Checkbox'
import type { CheckboxColor } from '../Checkbox'
import { Radio } from '../Radio'
import type { RadioColor } from '../Radio'
import { Toggle } from '../Toggle'
import { useThemeContext } from '../../theme'
import { useInteractiveState } from '../../hooks/useInteractiveState'
import {
  getFocusRingStyle,
  getStateTransition,
  getSurfaceFill,
  getSurfaceHairline,
  getSurfaceHoverFill,
  isFocusVisible,
} from '../Card/surface'

export function SelectionCard({
  type = 'checkbox',
  selected: selectedProp,
  onChange,
  disabled = false,
  title,
  description,
  showDescription = true,
  leadingContent,
  leadingType = 'featured-icon',
  icon: Icon,
  style,
  titleStyle,
  descriptionStyle,
  size = 'md',
  color = 'primary',
  expandedContent,
}: SelectionCardProps) {
  // Support both controlled and uncontrolled mode
  const [internalSelected, setInternalSelected] = useState(false)
  const isControlled = selectedProp !== undefined
  const selected = isControlled ? selectedProp : internalSelected

  const { theme } = useThemeContext()
  const { isHovered, isFocused, interactiveProps } = useInteractiveState(disabled)

  // The leading disc: a hairline circle one step off the card fill.
  const featuredIconTheme: ViewStyle = {
    backgroundColor: colors.bg[theme].subtle,
    borderColor: getSurfaceHairline(theme),
  }

  const handlePress = () => {
    if (disabled) return
    const newValue = !selected

    // Update internal state if uncontrolled
    if (!isControlled) {
      setInternalSelected(newValue)
    }

    // Always call onChange if provided
    onChange?.(newValue)
  }

  // One surface language with Card (Card/surface.ts): the card fill and
  // hairline at rest, a step darker under the pointer, and the interactive
  // teal when selected (#983): a teal edge on the selected-teal wash. Focus
  // from the keyboard draws the shared ring.
  const [focusVisible, setFocusVisible] = useState(false)
  const cardStyles = useMemo(() => {
    const baseStyles: ViewStyle[] = [styles.card, getStateTransition()]
    const interactive = !disabled

    let backgroundColor = getSurfaceFill(theme)
    let borderColor = getSurfaceHairline(theme)
    if (selected && interactive) {
      backgroundColor = colors.bg[theme].selected
      borderColor = colors.border[theme].selected
    } else if (isHovered && interactive) {
      backgroundColor = getSurfaceHoverFill(theme)
      borderColor = colors.border[theme].emphasis
    }
    baseStyles.push({ backgroundColor, borderColor, borderWidth: 1 })

    if (focusVisible && isFocused && interactive) {
      baseStyles.push(getFocusRingStyle(theme, true))
    }

    if (disabled) {
      baseStyles.push({ opacity: 0.5 })
    }

    if (Platform.OS === 'web') {
      baseStyles.push({ cursor: disabled ? 'not-allowed' : 'pointer' } as ViewStyle)
    }

    return baseStyles
  }, [theme, isHovered, disabled, isFocused, focusVisible, selected])

  // Render leading content based on type or custom content
  const renderLeadingContent = () => {
    if (leadingContent) {
      return <View style={styles.leadingContent}>{leadingContent}</View>
    }

    // Default featured icon with delivery truck placeholder
    if (leadingType === 'featured-icon' && Icon) {
      return (
        <View style={[styles.featuredIcon, featuredIconTheme]}>
          <Icon size={20} color={selected && !disabled ? colors.icon[theme].selected : colors.icon[theme].default} />
        </View>
      )
    }

    // Placeholder for other types
    return (
      <View style={[styles.featuredIcon, featuredIconTheme]}>
        <View style={[styles.iconPlaceholder, { backgroundColor: colors.fg[theme].muted }]} />
      </View>
    )
  }

  // Render the appropriate selection control
  const renderSelectionControl = () => {
    // Map color to appropriate type for each control
    const checkboxColor: CheckboxColor =
      color === 'red-green' ? 'primary' : (color as CheckboxColor)
    const radioColor: RadioColor = color === 'red-green' ? 'primary' : (color as RadioColor)

    switch (type) {
      case 'radio':
        return (
          <Radio
            checked={selected}
            onChange={onChange}
            disabled={disabled}
            size={size}
            color={radioColor}
          />
        )
      case 'toggle':
        return (
          <Toggle
            checked={selected}
            onChange={onChange}
            disabled={disabled}
            size={size}
            color={color}
          />
        )
      default:
        return (
          <Checkbox
            checked={selected}
            onChange={onChange}
            disabled={disabled}
            size={size}
            color={checkboxColor}
          />
        )
    }
  }

  const showExpanded = selected && expandedContent

  return (
    <View style={style ? [styles.wrapper, style] : styles.wrapper}>
      <Pressable
        onPress={handlePress}
        disabled={disabled}
        accessibilityRole={type === 'toggle' ? 'switch' : type}
        accessibilityState={{ checked: selected, disabled }}
        accessibilityLabel={title}
        {...(Platform.OS === 'web'
          ? ({ 'aria-checked': selected, 'aria-disabled': disabled || undefined } as Record<string, unknown>)
          : null)}
        style={[
          ...cardStyles,
          ...(showExpanded
            ? [
                { borderBottomLeftRadius: 0, borderBottomRightRadius: 0 } as ViewStyle,
              ]
            : []),
        ]}
        {...interactiveProps}
        onFocus={() => {
          setFocusVisible(isFocusVisible())
          interactiveProps.onFocus?.()
        }}
      >
        <View style={styles.content}>
          {/* Leading content */}
          {renderLeadingContent()}

          {/* Text content */}
          <View style={styles.textContent}>
            <Text
              style={[
                styles.title,
                { color: colors.text[theme].primary },
                titleStyle,
              ]}
            >
              {title}
            </Text>
            {showDescription && description && (
              <Text
                style={[
                  styles.description,
                  { color: colors.text[theme].secondary },
                  descriptionStyle,
                ]}
              >
                {description}
              </Text>
            )}
          </View>

          {/* Selection control */}
          <View style={styles.controlContainer}>{renderSelectionControl()}</View>
        </View>
      </Pressable>

      {/* Expanded content (ToggleCard-style: shown when selected) */}
      {showExpanded && (
        <View
          style={[
            styles.expandedContent,
            {
              backgroundColor: getSurfaceFill(theme),
              borderColor: selected && !disabled ? colors.border[theme].selected : getSurfaceHairline(theme),
            },
          ]}
        >
          {expandedContent}
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  card: {
    borderRadius: borderRadius.l,
    paddingVertical: spacing[12],
    paddingHorizontal: spacing[16],
    borderWidth: 1,
    minHeight: 64,
    justifyContent: 'center',
  },
  expandedContent: {
    borderWidth: 1,
    borderTopWidth: 0,
    borderBottomLeftRadius: borderRadius.l,
    borderBottomRightRadius: borderRadius.l,
    padding: spacing[16],
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[12],
  },
  leadingContent: {
    flexShrink: 0,
  },
  featuredIcon: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.max,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPlaceholder: {
    width: 16,
    height: 16,
    borderRadius: borderRadius.xs,
  },
  textContent: {
    flex: 1,
    gap: spacing[2],
  },
  title: {
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.fontSize,
    fontWeight: typography.bodyBold.fontWeight,
    lineHeight: typography.body.lineHeight,
  },
  description: {
    fontFamily: typography.caption.fontFamily,
    fontSize: typography.caption.fontSize,
    fontWeight: typography.caption.fontWeight,
    lineHeight: typography.caption.lineHeight,
  },
  controlContainer: {
    flexShrink: 0,
  },
})
