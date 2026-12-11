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
import { spacing } from '../../tokens/spacing'
import type { Theme } from '../../theme/createTheme'
import type { SelectionCardProps } from './SelectionCard.types'
import { Checkbox } from '../Checkbox'
import type { CheckboxColor } from '../Checkbox'
import { Radio } from '../Radio'
import type { RadioColor } from '../Radio'
import { Toggle } from '../Toggle'
import { useThemeContext } from '../../theme'
import { spaceKeyProps } from '../../accessibility/spaceKey'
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

  const { theme, tokens } = useThemeContext()
  const { colors } = tokens
  const themed = useMemo(() => themedStyles(tokens), [tokens])
  const { isHovered, isFocused, interactiveProps } = useInteractiveState(disabled)

  // The leading disc: a hairline circle one step off the card fill.
  const featuredIconTheme: ViewStyle = {
    backgroundColor: colors.bg[theme].subtle,
    borderColor: getSurfaceHairline(theme, tokens),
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
    const baseStyles: ViewStyle[] = [styles.card, themed.card, getStateTransition()]
    const interactive = !disabled

    let backgroundColor = getSurfaceFill(theme, tokens)
    let borderColor = getSurfaceHairline(theme, tokens)
    if (selected && interactive) {
      backgroundColor = colors.bg[theme].selected
      borderColor = colors.border[theme].selected
    } else if (isHovered && interactive) {
      backgroundColor = getSurfaceHoverFill(theme, tokens)
      borderColor = colors.border[theme].emphasis
    }
    baseStyles.push({ backgroundColor, borderColor, borderWidth: 1 })

    if (focusVisible && isFocused && interactive) {
      baseStyles.push(getFocusRingStyle(theme, true, undefined, tokens))
    }

    if (disabled) {
      baseStyles.push({ opacity: 0.5 })
    }

    if (Platform.OS === 'web') {
      baseStyles.push({ cursor: disabled ? 'not-allowed' : 'pointer' } as ViewStyle)
    }

    return baseStyles
  }, [theme, tokens, colors, themed, isHovered, disabled, isFocused, focusVisible, selected])

  // Render leading content based on type or custom content
  const renderLeadingContent = () => {
    if (leadingContent) {
      return <View style={styles.leadingContent}>{leadingContent}</View>
    }

    // Default featured icon with delivery truck placeholder
    if (leadingType === 'featured-icon' && Icon) {
      return (
        <View style={[styles.featuredIcon, themed.featuredIcon, featuredIconTheme]}>
          <Icon size={20} color={selected && !disabled ? colors.icon[theme].selected : colors.icon[theme].default} />
        </View>
      )
    }

    // Placeholder for other types
    return (
      <View style={[styles.featuredIcon, themed.featuredIcon, featuredIconTheme]}>
        <View style={[styles.iconPlaceholder, themed.iconPlaceholder, { backgroundColor: colors.fg[theme].muted }]} />
      </View>
    )
  }

  // The control is a picture of the card's state. The card is the control:
  // its Pressable carries the role, the checked state and the one press
  // handler. A live Checkbox / Radio / Toggle here was a second control
  // inside the first, with its own `onChange` (Scaffald/SaaS#1493).
  const renderSelectionControl = () => {
    // Map color to appropriate type for each control
    const checkboxColor: CheckboxColor =
      color === 'red-green' ? 'primary' : (color as CheckboxColor)
    const radioColor: RadioColor = color === 'red-green' ? 'primary' : (color as RadioColor)

    switch (type) {
      case 'radio':
        return <Radio decorative checked={selected} disabled={disabled} size={size} color={radioColor} />
      case 'toggle':
        return <Toggle decorative checked={selected} disabled={disabled} size={size} color={color} />
      default:
        return (
          <Checkbox decorative checked={selected} disabled={disabled} size={size} color={checkboxColor} />
        )
    }
  }

  const showExpanded = selected && expandedContent

  return (
    <View style={style ? [styles.wrapper, style] : styles.wrapper}>
      <Pressable
        onPress={handlePress}
        disabled={disabled}
        {...spaceKeyProps(handlePress, disabled)}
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
                themed.title,
                { color: colors.text[theme].primary },
                titleStyle,
              ]}
            >
              {title}
            </Text>
            {showDescription && description && (
              <Text
                style={[
                  themed.description,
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
            themed.expandedContent,
            {
              backgroundColor: getSurfaceFill(theme, tokens),
              borderColor: selected && !disabled ? colors.border[theme].selected : getSurfaceHairline(theme, tokens),
            },
          ]}
        >
          {expandedContent}
        </View>
      )}
    </View>
  )
}

/** The corners and type that follow a brand; layout stays in `styles`. */
function themedStyles({ borderRadius, typography }: Theme) {
  return StyleSheet.create({
    card: { borderRadius: borderRadius.l },
    expandedContent: {
      borderBottomLeftRadius: borderRadius.l,
      borderBottomRightRadius: borderRadius.l,
    },
    featuredIcon: { borderRadius: borderRadius.max },
    iconPlaceholder: { borderRadius: borderRadius.xs },
    title: {
      fontFamily: typography.bodyBold.fontFamily,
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
  })
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  card: {
    paddingVertical: spacing[12],
    paddingHorizontal: spacing[16],
    borderWidth: 1,
    minHeight: 64,
    justifyContent: 'center',
  },
  expandedContent: {
    borderWidth: 1,
    borderTopWidth: 0,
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
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPlaceholder: {
    width: 16,
    height: 16,
  },
  textContent: {
    flex: 1,
    gap: spacing[2],
  },
  controlContainer: {
    flexShrink: 0,
  },
})
