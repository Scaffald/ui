/**
 * FileUploadDropZone component (Base version for React Native)
 * Clickable area for file selection
 *
 * Note: This is the base React Native version.
 * The web version with drag-and-drop is in FileUploadDropZone.web.tsx
 *
 * @example
 * ```tsx
 * import { FileUploadDropZone } from '@scaffald/ui'
 *
 * <FileUploadDropZone
 *   onFilesSelected={(files) => handleFiles(files)}
 *   message="Tap to choose files"
 * />
 * ```
 */

import { useState } from 'react'
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native'
import { Upload } from 'lucide-react-native'
import type { FileUploadDropZoneProps } from './FileUpload.types'
import { useThemeContext } from '../../theme'
import { getDropZoneStyle } from './FileUpload.styles'
import { spacing } from '../../tokens/spacing'
import { typography } from '../../tokens/typography'

/**
 * FileUploadDropZone component
 */
export function FileUploadDropZone({
  onFilesSelected,
  accept,
  multiple = true,
  disabled = false,
  isDragging = false,
  onDragEnter,
  onDragLeave,
  icon: CustomIcon,
  message = 'Drag & drop or choose files to upload',
  helperText = 'Max file size 1MB',
  style,
}: FileUploadDropZoneProps) {
  const [isHovered, setIsHovered] = useState(false)
  const { theme } = useThemeContext()

  // Icon component (custom or default Upload)
  const IconComponent = CustomIcon || Upload

  const [isFocused, setIsFocused] = useState(false)
  const zone = getDropZoneStyle(theme, {
    disabled,
    dragging: isDragging,
    hovered: isHovered,
    focused: isFocused,
  })

  // Handle press (for React Native, this would trigger a file picker library)
  const handlePress = () => {
    if (disabled) return

    // Note: In a real React Native implementation, you would use a library like:
    // import DocumentPicker from 'react-native-document-picker'
    // const result = await DocumentPicker.pick({ type: [DocumentPicker.types.allFiles], allowMultiSelection: multiple })
    // onFilesSelected(result)

    // For now, this is a placeholder that the web version will override
    console.warn('FileUploadDropZone: File picker not implemented for React Native')
  }

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      style={({ pressed }) => [
        styles.container,
        zone.container,
        pressed && !disabled && { backgroundColor: zone.container.backgroundColor },
        style,
      ]}
      {...(Platform.OS === 'web' && {
        onMouseEnter: () => setIsHovered(true),
        onMouseLeave: () => setIsHovered(false),
      })}
      accessibilityRole="button"
      accessibilityLabel={helperText ? `${message}. ${helperText}` : message}
      accessibilityState={{ disabled }}
    >
      <View style={styles.content}>
        {/* Icon */}
        <View style={zone.iconWell}>
          <IconComponent size={20} color={zone.iconColor} />
        </View>

        {/* Message */}
        <Text style={[styles.message, { color: zone.messageColor }]}>{message}</Text>

        {/* Helper text */}
        {helperText && (
          <Text style={[styles.helperText, { color: zone.helperColor }]}>{helperText}</Text>
        )}
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  container: {
    minHeight: 146,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
  },
  message: {
    fontFamily: typography.smallMedium.fontFamily,
    fontSize: typography.body.fontSize,
    fontWeight: typography.smallMedium.fontWeight,
    lineHeight: typography.body.lineHeight,
    textAlign: 'center',
  },
  helperText: {
    fontFamily: typography.small.fontFamily,
    fontSize: typography.small.fontSize,
    lineHeight: typography.small.lineHeight,
    textAlign: 'center',
  },
})
