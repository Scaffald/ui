/**
 * FileUploadItem component
 * Individual file display with icon, info, progress, and remove button
 *
 * @example
 * ```tsx
 * import { FileUploadItem } from '@scaffald/ui'
 *
 * <FileUploadItem
 *   file={uploadedFile}
 *   onRemove={() => handleRemove(file.id)}
 * />
 * ```
 */

import { useState } from 'react'
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native'
import { X, CheckCircle, AlertCircle } from 'lucide-react-native'
import type { FileUploadItemProps } from './FileUpload.types'
import { FileUploadProgress } from './FileUploadProgress'
import { getFileIcon, formatFileSize } from './FileUpload.utils'
import { useThemeContext } from '../../theme'
import { colors } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { borderRadius } from '../../tokens/borders'
import { typography } from '../../tokens/typography'

/**
 * FileUploadItem component
 */
export function FileUploadItem({
  file,
  onRemove,
  variant = 'default',
  disabled = false,
  style,
}: FileUploadItemProps) {
  const [isRemoveHovered, setIsRemoveHovered] = useState(false)
  const { theme } = useThemeContext()

  // Get file icon
  const FileIconComponent = getFileIcon(file.type)

  // Determine icon size based on variant
  const iconSize = variant === 'featured-icon' ? 48 : 40

  // Get status-specific colors and text
  const getStatusInfo = () => {
    switch (file.status) {
      case 'uploading':
        return {
          text: 'Uploading...',
          color: colors.text[theme].emphasis,
          showProgress: true,
          icon: null,
        }
      case 'success':
        return {
          text: 'Upload complete',
          color: colors.fg[theme].success,
          showProgress: false,
          icon: CheckCircle,
        }
      case 'error':
        return {
          text: file.error || 'Upload failed',
          color: colors.fg[theme].error,
          showProgress: false,
          icon: AlertCircle,
        }
      default:
        return {
          text: formatFileSize(file.size),
          color: colors.text[theme].tertiary,
          showProgress: false,
          icon: null,
        }
    }
  }

  const statusInfo = getStatusInfo()

  // Get text colors
  const fileNameColor = colors.text[theme].primary
  const iconColor = colors.icon[theme].muted

  // Get size text for uploading state
  const getSizeText = () => {
    if (file.status === 'uploading' && file.uploadedSize !== undefined) {
      return `${formatFileSize(file.uploadedSize)} of ${formatFileSize(file.size)}`
    }
    return formatFileSize(file.size)
  }

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme === 'dark' ? colors.bg.dark.subtle : colors.bg.light.default,
          borderColor:
            file.status === 'error' ? colors.border[theme].error : colors.border[theme].default,
        },
        style,
      ]}
    >
      <View style={styles.row}>
        {/* File icon */}
        <View
          style={[
            styles.iconContainer,
            {
              width: iconSize,
              height: iconSize,
              backgroundColor: colors.bg[theme].muted,
            },
          ]}
        >
          <FileIconComponent size={Math.round(iconSize * 0.45)} color={iconColor} />
        </View>

        {/* File info */}
        <View style={styles.content}>
          <Text style={[styles.fileName, { color: fileNameColor }]} numberOfLines={1}>
            {file.name}
          </Text>

          <View style={styles.statusRow}>
            {/* Status icon */}
            {statusInfo.icon && (
              <statusInfo.icon size={14} color={statusInfo.color} style={styles.statusIcon} />
            )}

            {/* Status text */}
            <Text style={[styles.statusText, { color: statusInfo.color }]}>
              {statusInfo.text}
            </Text>

            {/* Progress percentage for uploading */}
            {file.status === 'uploading' && file.progress !== undefined && (
              <Text style={[styles.statusText, { color: statusInfo.color }]}>
                {' '}
                · {Math.round(file.progress)}%
              </Text>
            )}

            {/* File size */}
            {file.status !== 'error' && (
              <Text
                style={[
                  styles.sizeText,
                  { color: colors.text[theme].tertiary },
                ]}
              >
                {' '}
                · {getSizeText()}
              </Text>
            )}
          </View>
        </View>

        {/* Remove button */}
        {onRemove && (
          <Pressable
            onPress={onRemove}
            disabled={disabled}
            style={({ pressed }) => [
              styles.removeButton,
              (isRemoveHovered || pressed) &&
                !disabled && { backgroundColor: colors.bg[theme].muted },
              disabled && { opacity: 0.45 },
            ]}
            {...(Platform.OS === 'web' && {
              onMouseEnter: () => setIsRemoveHovered(true),
              onMouseLeave: () => setIsRemoveHovered(false),
            })}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${file.name}`}
          >
            <X size={16} color={colors.icon[theme].muted} />
          </Pressable>
        )}
      </View>

      {/* Progress bar */}
      {statusInfo.showProgress && file.progress !== undefined && (
        <View style={styles.progressContainer}>
          <FileUploadProgress progress={file.progress} color={colors.fg[theme].selected} />
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    borderRadius: borderRadius.l,
    borderWidth: 1,
    padding: spacing[12],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[12],
  },
  iconContainer: {
    borderRadius: borderRadius.l,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    minWidth: 0,
    gap: spacing[2],
  },
  fileName: {
    fontFamily: typography.small.fontFamily,
    fontSize: typography.small.fontSize,
    fontWeight: typography.bodyMedium.fontWeight,
    lineHeight: typography.small.lineHeight,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIcon: {
    marginRight: spacing[4],
  },
  statusText: {
    fontFamily: typography.caption.fontFamily,
    fontSize: typography.caption.fontSize,
    lineHeight: typography.caption.lineHeight,
  },
  sizeText: {
    fontFamily: typography.caption.fontFamily,
    fontSize: typography.caption.fontSize,
    lineHeight: typography.caption.lineHeight,
  },
  removeButton: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.m,
  },
  progressContainer: {
    marginTop: spacing[10],
  },
})
