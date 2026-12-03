/**
 * SelectionLabel — the label, "(optional)" marker and helper/error line that
 * Checkbox, Radio and Toggle all draw beside their indicator. One copy, so
 * the three controls set their text on the same scale and the same rhythm.
 *
 * Internal to the controls family; not exported from the package.
 */

import type { ReactNode } from 'react'
import { StyleSheet, Text, View, type TextStyle } from 'react-native'
import { colors } from '../../tokens/colors'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { fontSize, fontWeight, lineHeight, typography } from '../../tokens/typography'
import { HelperText } from '../HelperText'

export type SelectionLabelSize = 'sm' | 'md'

/** Label line height per size — the indicator centres itself on it. */
export const selectionLabelLineHeight: Record<SelectionLabelSize, number> = {
  sm: lineHeight.sm,
  md: lineHeight.md,
}

/** Gap between indicator and label per size. */
export const selectionGap: Record<SelectionLabelSize, number> = {
  sm: spacing[8],
  md: spacing[10],
}

export interface SelectionLabelProps {
  theme: ResolvedThemeMode
  size: SelectionLabelSize
  disabled: boolean
  label?: string
  labelElement?: ReactNode
  optional?: boolean
  message?: string
  messageType: 'default' | 'error' | 'disabled'
  labelStyle?: object
  helperTextStyle?: object
}

export function SelectionLabel({
  theme,
  size,
  disabled,
  label,
  labelElement,
  optional,
  message,
  messageType,
  labelStyle,
  helperTextStyle,
}: SelectionLabelProps) {
  if (!label && !labelElement && !message) return null

  const type: TextStyle = {
    fontSize: size === 'sm' ? fontSize.sm : fontSize.md,
    lineHeight: selectionLabelLineHeight[size],
  }

  return (
    <View style={styles.textContainer}>
      {(label || labelElement) && (
        <View style={styles.labelRow}>
          {labelElement ?? (
            <Text
              style={[
                styles.label,
                type,
                { color: disabled ? colors.text[theme].disabled : colors.text[theme].primary },
                labelStyle,
              ]}
            >
              {label}
              {optional && (
                <Text
                  style={{ color: disabled ? colors.text[theme].disabled : colors.text[theme].tertiary }}
                >
                  {' '}
                  (optional)
                </Text>
              )}
            </Text>
          )}
        </View>
      )}
      {message ? (
        <HelperText type={messageType} textStyle={helperTextStyle}>
          {message}
        </HelperText>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  textContainer: { flexDirection: 'column', flexShrink: 1, gap: spacing[2] },
  labelRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  label: {
    fontFamily: typography.body.fontFamily,
    fontWeight: fontWeight.regular,
  },
})
