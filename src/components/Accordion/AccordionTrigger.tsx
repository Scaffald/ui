/**
 * AccordionTrigger component
 * Clickable header for accordion items
 */

import { useMemo } from 'react'
import { View, Pressable, Text, StyleSheet, type TextStyle } from 'react-native'
import type { AccordionTriggerProps } from './Accordion.types'
import { useAccordionItemContext } from './AccordionItem'
import { spacing } from '../../tokens/spacing'
import { getStateTransition, getSurfaceHoverFill, getSurfacePressedFill } from '../Card/surface'
import { useThemeContext } from '../../theme'
import { ChevronIcon } from './ChevronIcon'

export function AccordionTrigger({
  children,
  icon,
  hintMessage,
  hintIcon,
  hintColor,
  containerStyle,
  titleStyle,
  hintStyle,
}: AccordionTriggerProps) {
  const itemContext = useAccordionItemContext()
  const { theme, tokens } = useThemeContext()
  const { colors } = tokens
  const text = useMemo(() => {
    const { typography } = tokens
    const title: TextStyle = {
      fontFamily: typography.bodyMedium.fontFamily,
      fontSize: typography.body.fontSize,
      fontWeight: typography.bodyMedium.fontWeight as TextStyle['fontWeight'],
      lineHeight: typography.body.lineHeight,
    }
    const hint: TextStyle = {
      fontFamily: typography.body.fontFamily,
      fontSize: typography.small.fontSize,
      fontWeight: typography.body.fontWeight as TextStyle['fontWeight'],
      lineHeight: typography.small.lineHeight,
    }
    return { title, hint }
  }, [tokens])

  return (
    <Pressable
      {...itemContext.getTriggerProps()}
      style={({ pressed }) => [
        styles.trigger,
        getStateTransition(),
        {
          borderRadius: tokens.borderRadius.l,
          backgroundColor:
            pressed && !itemContext.disabled
              ? getSurfacePressedFill(theme, tokens)
              : itemContext.isHovered && !itemContext.disabled
                ? getSurfaceHoverFill(theme, tokens)
                : 'transparent',
        },
        containerStyle,
      ]}
    >
      {/* Left side - Icon + Content */}
      <View style={styles.leftContainer}>
        {/* Optional icon */}
        {icon && <View style={styles.iconContainer}>{icon}</View>}

        {/* Content - Title + Hint */}
        <View style={styles.contentContainer}>
          {/* Title */}
          <Text
            style={[
              text.title,
              {
                color: itemContext.disabled
                  ? colors.text[theme].disabled
                  : colors.text[theme].primary,
              },
              titleStyle,
            ]}
          >
            {children}
          </Text>

          {/* Optional hint message */}
          {hintMessage && (
            <View style={styles.hintContainer}>
              {hintIcon && <View style={styles.hintIconContainer}>{hintIcon}</View>}
              <Text
                style={[
                  text.hint,
                  {
                    color: hintColor || colors.text[theme].tertiary,
                  },
                  hintStyle,
                ]}
              >
                {hintMessage}
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Right side - Chevron */}
      <ChevronIcon
        expanded={itemContext.isExpanded}
        color={itemContext.disabled ? colors.text[theme].disabled : colors.text[theme].secondary}
      />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: -spacing[16],
    marginVertical: -spacing[10],
    paddingHorizontal: spacing[16],
    paddingVertical: spacing[10],
  },
  leftContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[12],
    flex: 1,
  },
  iconContainer: {
    width: 24,
    height: 24,
  },
  contentContainer: {
    flexDirection: 'column',
    gap: spacing[2],
    flex: 1,
  },
  hintContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[6],
    paddingVertical: spacing[2],
  },
  hintIconContainer: {
    width: 16,
    height: 16,
  },
})
