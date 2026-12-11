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

import { useEffect, useMemo, useRef, useState } from 'react'
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native'
import { Upload } from 'lucide-react-native'
import type { FileUploadDropZoneProps } from './FileUpload.types'
import { useThemeContext } from '../../theme'
import { getDropZoneStyle, getDropZoneTextStyles } from './FileUpload.styles'
import { a11yState } from '../../accessibility/a11yState'
import { Spinner } from '../Spinner'
import { spacing } from '../../tokens/spacing'

/**
 * FileUploadDropZone component (Web version)
 */
export function FileUploadDropZone({
  onFilesSelected,
  accept,
  multiple = true,
  disabled: disabledProp = false,
  loading = false,
  loadingMessage = 'Uploading…',
  isDragging: externalIsDragging,
  onDragEnter,
  onDragLeave,
  icon: CustomIcon,
  message: idleMessage = 'Drag & drop or choose files to upload',
  helperText = 'Max file size 1MB',
  style,
}: FileUploadDropZoneProps) {
  // While files upload the zone takes no more of them.
  const disabled = disabledProp || loading
  const [isHovered, setIsHovered] = useState(false)
  const [internalIsDragging, setInternalIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const message = loading ? loadingMessage : idleMessage
  const dragCounterRef = useRef(0)

  const { theme, tokens } = useThemeContext()
  const text = useMemo(() => getDropZoneTextStyles(tokens), [tokens])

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
  }, tokens)

  // Handle files from either drag-drop or file input
  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return

    // Convert FileList to File array
    const chosen = Array.from(files)
    // The picker keeps to one file by itself; a drop does not.
    const fileArray = multiple ? chosen : chosen.slice(0, 1)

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
  const handleDragEnter = (event: DragEvent) => {
    event.preventDefault()
    event.stopPropagation()

    if (disabled) return

    dragCounterRef.current++

    if (event.dataTransfer?.items && event.dataTransfer.items.length > 0) {
      setInternalIsDragging(true)
      onDragEnter?.()
    }
  }

  const handleDragLeave = (event: DragEvent) => {
    event.preventDefault()
    event.stopPropagation()

    if (disabled) return

    dragCounterRef.current--

    if (dragCounterRef.current === 0) {
      setInternalIsDragging(false)
      onDragLeave?.()
    }
  }

  const handleDragOver = (event: DragEvent) => {
    event.preventDefault()
    event.stopPropagation()

    if (disabled) return

    // Show copy cursor
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy'
  }

  const handleDrop = (event: DragEvent) => {
    event.preventDefault()
    event.stopPropagation()

    if (disabled) return

    // Reset drag state
    dragCounterRef.current = 0
    setInternalIsDragging(false)
    onDragLeave?.()

    // Get files from drop event
    handleFiles(event.dataTransfer?.files ?? null)
  }

  // React Native Web passes no drag events to a Pressable's element, so they
  // are listened for on the element itself.
  const zoneRef = useRef<View>(null)
  const dragHandlers = useRef({ handleDragEnter, handleDragOver, handleDragLeave, handleDrop })
  dragHandlers.current = { handleDragEnter, handleDragOver, handleDragLeave, handleDrop }
  useEffect(() => {
    const el = zoneRef.current as unknown as HTMLElement | null
    if (!el?.addEventListener) return
    const on = (event: DragEvent) => {
      const h = dragHandlers.current
      if (event.type === 'dragenter') h.handleDragEnter(event)
      else if (event.type === 'dragover') h.handleDragOver(event)
      else if (event.type === 'dragleave') h.handleDragLeave(event)
      else h.handleDrop(event)
    }
    const types = ['dragenter', 'dragover', 'dragleave', 'drop'] as const
    for (const type of types) el.addEventListener(type, on)
    return () => {
      for (const type of types) el.removeEventListener(type, on)
    }
  }, [])

  return (
    <Pressable
      ref={zoneRef}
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
      } as Partial<Record<string, unknown>>)}
      accessibilityRole="button"
      accessibilityLabel={helperText ? `${message}. ${helperText}` : message}
      {...a11yState({ disabled, busy: loading || undefined })}
    >
      <View style={styles.content}>
        {/* Icon */}
        <View style={zone.iconWell}>
          {loading ? (
            <View aria-hidden>
              <Spinner size="md" />
            </View>
          ) : (
            <IconComponent size={20} color={zone.iconColor} />
          )}
        </View>

        {/* Message */}
        <Text style={[text.message, { color: zone.messageColor }]}>{message}</Text>

        {/* Helper text */}
        {helperText && (
          <Text style={[text.helperText, { color: zone.helperColor }]}>{helperText}</Text>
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
})
