/**
 * AccordionContent component
 * Collapsible content area for accordion items. Mount/unmount is driven by
 * the item's `isExpanded` flag; the surrounding layout shift is animated by
 * `LayoutAnimation` (configured at the Accordion root before the state
 * change).
 */

import { useMemo } from 'react'
import { StyleSheet, Text, View, type TextStyle } from 'react-native'
import type { AccordionContentProps } from './Accordion.types'
import { useAccordionItemContext } from './AccordionItem'
import { spacing } from '../../tokens/spacing'
import { useThemeContext } from '../../theme'

export function AccordionContent({
  children,
  containerStyle,
  contentStyle,
}: AccordionContentProps) {
  const itemContext = useAccordionItemContext()
  const { theme, tokens } = useThemeContext()
  const { colors } = tokens
  const contentText = useMemo<TextStyle>(
    () => ({
      fontFamily: tokens.typography.body.fontFamily,
      fontSize: tokens.typography.small.fontSize,
      fontWeight: tokens.typography.body.fontWeight as TextStyle['fontWeight'],
      lineHeight: tokens.typography.small.lineHeight,
    }),
    [tokens]
  )

  if (!itemContext.isExpanded) {
    return null
  }

  return (
    <View style={[styles.container, containerStyle]}>
      <View
        style={[
          styles.divider,
          {
            backgroundColor: colors.border[theme].default,
          },
        ]}
      />

      {typeof children === 'string' ? (
        <Text
          style={[
            contentText,
            {
              color: colors.text[theme].secondary,
            },
            contentStyle,
          ]}
        >
          {children}
        </Text>
      ) : (
        <View style={styles.customContent}>{children}</View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginTop: spacing[12],
    gap: spacing[12],
  },
  divider: {
    height: 1,
    width: '100%',
  },
  customContent: {},
})
