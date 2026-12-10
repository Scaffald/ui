/**
 * ActionSheet styles
 * iOS 26 glassmorphic action sheet design from Figma
 */

import type { ViewStyle, TextStyle } from 'react-native'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { defaultTheme, type Theme } from '../../theme/createTheme'
import { quietPanel } from '../../tokens/surfaces'

export function getActionSheetStyles(theme: ResolvedThemeMode, tokens: Theme = defaultTheme) {
  const { colors, borderRadius } = tokens
  const overlay: ViewStyle = {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.bg[theme].overlay,
    justifyContent: 'flex-end',
    alignItems: 'center',
  }

  const container: ViewStyle = {
    width: '100%',
    maxWidth: 400,
    // The prototype's sheet: the quiet panel, squared off along the bottom
    // edge it rises from. No blur — it is opaque, like every other surface.
    ...quietPanel(theme, tokens),
    borderBottomWidth: 0,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    padding: 14,
    gap: 10,
  }

  const titleArea: ViewStyle = {
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 24,
    gap: 10,
    alignItems: 'center',
  }

  const titleText: TextStyle = {
    fontSize: 17,
    fontWeight: '600',
    lineHeight: 22,
    letterSpacing: -0.43,
    color: colors.labels[theme].primary,
    textAlign: 'center',
  }

  const descriptionText: TextStyle = {
    fontSize: 17,
    fontWeight: '400',
    lineHeight: 22,
    letterSpacing: -0.43,
    color: colors.labels[theme].primary,
    textAlign: 'center',
  }

  const buttonsContainer: ViewStyle = {
    gap: 10,
  }

  const actionButton: ViewStyle = {
    // minHeight, not height: the label scales with the system text size and
    // may wrap, and a fixed 48 cut it off (#1580).
    minHeight: 48,
    borderRadius: borderRadius.pill,
    backgroundColor: colors.fills[theme].secondary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 13,
  }

  const actionButtonPressed: ViewStyle = {
    backgroundColor: colors.fills[theme].primary,
  }

  const actionText: TextStyle = {
    fontSize: 17,
    fontWeight: '510' as TextStyle['fontWeight'],
    lineHeight: 22,
    letterSpacing: -0.43,
    color: colors.labels[theme].primary,
    textAlign: 'center',
    // Lets a long label wrap inside the row instead of running off its edge.
    flexShrink: 1,
  }

  const destructiveText: TextStyle = {
    ...actionText,
    // The error foreground: legible on the dark fill, unlike the system red.
    color: colors.fg[theme].error,
  }

  const disabledText: TextStyle = {
    ...actionText,
    color: colors.labels[theme].tertiary,
  }

  const cancelButton: ViewStyle = {
    ...actionButton,
    backgroundColor: colors.fills[theme].secondary,
    marginTop: 4,
  }

  const cancelText: TextStyle = {
    ...actionText,
    fontWeight: '600',
    // Teal, the interactive accent (#983), not the iOS system blue.
    color: colors.fg[theme].active,
  }

  return {
    overlay,
    container,
    titleArea,
    titleText,
    descriptionText,
    buttonsContainer,
    actionButton,
    actionButtonPressed,
    actionText,
    destructiveText,
    disabledText,
    cancelButton,
    cancelText,
  }
}
