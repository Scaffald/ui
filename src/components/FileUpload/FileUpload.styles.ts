/**
 * FileUpload component styles
 * Style factory functions for file upload component
 */

import { Platform, type ViewStyle, type TextStyle } from 'react-native'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { defaultTheme, type Theme } from '../../theme/createTheme'

export interface FileUploadStyleConfig {
  container: ViewStyle
  label: TextStyle
  listContainer: ViewStyle
  error: TextStyle
}

/**
 * Get file upload styles based on theme and disabled state
 */
export function getFileUploadStyles(
  theme: ResolvedThemeMode,
  disabled: boolean,
  { colors, typography }: Theme = defaultTheme
): FileUploadStyleConfig {
  const labelColor = disabled ? colors.text[theme].disabled : colors.text[theme].secondary

  // Container styles
  const container: ViewStyle = {
    gap: spacing[8],
  }

  // Label styles
  // Same label as every other field (see Input/field.ts).
  const label: TextStyle = {
    fontFamily: typography.smallMedium.fontFamily,
    fontSize: typography.smallMedium.fontSize,
    fontWeight: typography.smallMedium.fontWeight as TextStyle['fontWeight'],
    lineHeight: typography.smallMedium.lineHeight,
    color: labelColor,
  }

  // List container styles
  const listContainer: ViewStyle = {
    // Gap is handled by FileUploadList
  }

  // Error styles
  const error: TextStyle = {
    fontFamily: typography.small.fontFamily,
    fontSize: typography.small.fontSize,
    lineHeight: typography.small.lineHeight,
    color: colors.fg[theme].error,
  }

  return {
    container,
    label,
    listContainer,
    error,
  }
}

export interface DropZoneState {
  disabled?: boolean
  dragging?: boolean
  hovered?: boolean
  focused?: boolean
}

/**
 * Drop zone surface, border and content colours for a state.
 *
 * Neutral at rest (a dashed warm-grey rule, not the stray violet it was), one
 * step firmer on hover, and the interactive teal while a file is held over it
 * (#983). Shared by the native and web drop zones.
 */
export function getDropZoneStyle(
  theme: ResolvedThemeMode,
  state: DropZoneState,
  { colors, borderRadius }: Theme = defaultTheme
) {
  const dark = theme === 'dark'
  const border = state.disabled
    ? colors.border[theme].disabled
    : state.dragging
      ? colors.border[theme].focus
      : state.hovered
        ? colors.border[theme].emphasis
        : dark
          ? colors.border.dark.muted
          : colors.border.light.muted

  const background = state.disabled
    ? colors.bg[theme].disabled
    : state.dragging
      ? colors.bg[theme].selected
      : state.hovered
        ? colors.bg[theme].subtle
        : dark
          ? colors.bg.dark.subtle
          : colors.bg.light.default

  const container: ViewStyle = {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: borderRadius.l,
    borderColor: border,
    backgroundColor: background,
    paddingHorizontal: spacing[24],
    paddingVertical: spacing[28],
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web'
      ? ({
          outlineStyle: 'none',
          cursor: state.disabled ? 'not-allowed' : 'pointer',
          transition: 'border-color 120ms ease-out, background-color 120ms ease-out, box-shadow 120ms ease-out',
          boxShadow:
            state.focused && !state.disabled ? `0 0 0 3px ${colors.bg[theme].selected}` : 'none',
        } as unknown as ViewStyle)
      : null),
  }

  return {
    container,
    iconWell: {
      width: 40,
      height: 40,
      borderRadius: borderRadius.max,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: state.dragging ? colors.bg[theme].default : colors.bg[theme].muted,
      marginBottom: spacing[8],
    } as ViewStyle,
    iconColor: state.disabled
      ? colors.icon[theme].disabled
      : state.dragging
        ? colors.fg[theme].selected
        : colors.icon[theme].muted,
    messageColor: state.disabled ? colors.text[theme].disabled : colors.text[theme].primary,
    helperColor: state.disabled ? colors.text[theme].disabled : colors.text[theme].tertiary,
  }
}

/**
 * The drop zone's two lines of text, in the theme's type. Shared by the native
 * and web drop zones.
 */
export function getDropZoneTextStyles({ typography }: Theme = defaultTheme): {
  message: TextStyle
  helperText: TextStyle
} {
  return {
    message: {
      fontFamily: typography.smallMedium.fontFamily,
      fontSize: typography.body.fontSize,
      fontWeight: typography.smallMedium.fontWeight as TextStyle['fontWeight'],
      lineHeight: typography.body.lineHeight,
      textAlign: 'center',
    },
    helperText: {
      fontFamily: typography.small.fontFamily,
      fontSize: typography.small.fontSize,
      lineHeight: typography.small.lineHeight,
      textAlign: 'center',
    },
  }
}
