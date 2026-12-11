/**
 * SelectionLabel — the label, "(optional)" marker and helper/error line that
 * Checkbox, Radio and Toggle all draw beside their indicator. One copy, so
 * the three controls set their text on the same scale and the same rhythm.
 *
 * Internal to the controls family; not exported from the package.
 */

import type { ReactNode } from 'react'
import { StyleSheet, Text, View, type TextStyle } from 'react-native'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { fontWeight } from '../../tokens/typography'
import { defaultTheme, type Theme } from '../../theme/createTheme'
import { useThemeTokens } from '../../theme/ThemeProvider'
import { HelperText } from '../HelperText'

export type SelectionLabelSize = 'sm' | 'md'

/** Label line height per size — the indicator centres itself on it. */
export function getSelectionLabelLineHeight(
  size: SelectionLabelSize,
  tokens: Theme = defaultTheme
): number {
  return size === 'sm' ? tokens.lineHeight.sm : tokens.lineHeight.md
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
  /** Id for the helper or error line, so the control can point at it. */
  messageId?: string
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
  messageId,
  labelStyle,
  helperTextStyle,
}: SelectionLabelProps) {
  const tokens = useThemeTokens()
  if (!label && !labelElement && !message) return null
  const { colors } = tokens

  const type: TextStyle = {
    ...tokens.font('body', fontWeight.regular),
    fontSize: size === 'sm' ? tokens.fontSize.sm : tokens.fontSize.md,
    lineHeight: getSelectionLabelLineHeight(size, tokens),
  }

  return (
    <View style={styles.textContainer}>
      {(label || labelElement) && (
        <View style={styles.labelRow}>
          {labelElement ?? (
            <Text
              style={[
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
        <HelperText type={messageType} textStyle={helperTextStyle} nativeID={messageId}>
          {message}
        </HelperText>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  textContainer: { flexDirection: 'column', flexShrink: 1, gap: spacing[2] },
  labelRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
})
