/**
 * FileUploadDropZone component (Web version with drag-and-drop)
 * Clickable area with HTML5 drag-and-drop support for file selection
 *
 * @example
 * ```tsx
 * import { FileUploadDropZone } from '@scaffald/ui'
 *
 * <FileUploadDropZone
 *   onFilesSelected={(files) => handleFiles(files)}
 *   accept="image/*"
 *   multiple
 * />
 * ```
 */

import { useState, useRef } from 'react'
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native'
import { Upload } from 'lucide-react-native'
import type { FileUploadDropZoneProps } from './FileUpload.types'
import { useThemeContext } from '../../theme'
import { getDropZoneStyle } from './FileUpload.styles'
import { spacing } from '../../tokens/spacing'
import { typography } from '../../tokens/typography'

/**
 * FileUploadDropZone component (Web version)
 */
export function FileUploadDropZone({
  onFilesSelected,
  accept,
  multiple = true,
  disabled = false,
  isDragging: externalIsDragging,
  onDragEnter,
  onDragLeave,
  icon: CustomIcon,
  message = 'Drag & drop or choose files to upload',
  helperText = 'Max file size 1MB',
  style,
}: FileUploadDropZoneProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [internalIsDragging, setInternalIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const dragCounterRef = useRef(0)

  const { theme } = useThemeContext()

  // Use external drag state if provided, otherwise use internal
  const isDragging = externalIsDragging ?? internalIsDragging

  // Icon component (custom or default Upload)
  const IconComponent = CustomIcon || Upload

  const [isFocused, setIsFocused] = useState(false)
  const zone = getDropZoneStyle(theme, {
    disabled,
    dragging: isDragging,
    hovered: isHovered,
    focused: isFocused,
  })

  // Handle files from either drag-drop or file input
  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return

    // Convert FileList to File array
    const fileArray = Array.from(files)

    // Call callback
    onFilesSelected(fileArray)
  }

  // Handle click to open file picker
  const handlePress = () => {
    if (disabled) return
    fileInputRef.current?.click()
  }

  // Handle file input change
  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(event.target.files)
    // Reset input so the same file can be selected again
    event.target.value = ''
  }

  // Drag and drop handlers
  const handleDragEnter = (event: React.DragEvent) => {
    event.preventDefault()
    event.stopPropagation()

    if (disabled) return

    dragCounterRef.current++

    if (event.dataTransfer.items && event.dataTransfer.items.length > 0) {
      setInternalIsDragging(true)
      onDragEnter?.()
    }
  }

  const handleDragLeave = (event: React.DragEvent) => {
    event.preventDefault()
    event.stopPropagation()

    if (disabled) return

    dragCounterRef.current--

    if (dragCounterRef.current === 0) {
      setInternalIsDragging(false)
      onDragLeave?.()
    }
  }

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault()
    event.stopPropagation()

    if (disabled) return

    // Show copy cursor
    event.dataTransfer.dropEffect = 'copy'
  }

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault()
    event.stopPropagation()

    if (disabled) return

    // Reset drag state
    dragCounterRef.current = 0
    setInternalIsDragging(false)
    onDragLeave?.()

    // Get files from drop event
    const { files } = event.dataTransfer
    handleFiles(files)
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
        onDragEnter: handleDragEnter,
        onDragOver: handleDragOver,
        onDragLeave: handleDragLeave,
        onDrop: handleDrop,
      } as Partial<Record<string, unknown>>)}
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

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleFileInputChange}
        style={{ display: 'none' }}
        disabled={disabled}
      />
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
