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

import { useMemo, useState } from 'react'
import { View, Text, Pressable, StyleSheet, Platform, type TextStyle, type ViewStyle } from 'react-native'
import { X, CheckCircle, AlertCircle } from 'lucide-react-native'
import type { FileUploadItemProps } from './FileUpload.types'
import { FileUploadProgress } from './FileUploadProgress'
import { getFileIcon, formatFileSize } from './FileUpload.utils'
import { useThemeContext } from '../../theme'
import type { Theme } from '../../theme/createTheme'
import { spacing } from '../../tokens/spacing'
import { fontWeight } from '../../tokens/typography'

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
  const { theme, tokens } = useThemeContext()
  const { colors } = tokens
  const themed = useMemo(() => getThemedStyles(tokens), [tokens])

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
        themed.container,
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
            themed.iconContainer,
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
          <Text style={[themed.fileName, { color: fileNameColor }]} numberOfLines={1}>
            {file.name}
          </Text>

          <View style={styles.statusRow}>
            {/* Status icon */}
            {statusInfo.icon && (
              <statusInfo.icon size={14} color={statusInfo.color} style={styles.statusIcon} />
            )}

            {/* Status text */}
            <Text style={[themed.statusText, { color: statusInfo.color }]}>
              {statusInfo.text}
            </Text>

            {/* Progress percentage for uploading */}
            {file.status === 'uploading' && file.progress !== undefined && (
              <Text style={[themed.statusText, { color: statusInfo.color }]}>
                {' '}
                · {Math.round(file.progress)}%
              </Text>
            )}

            {/* File size */}
            {file.status !== 'error' && (
              <Text
                style={[
                  themed.sizeText,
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
              themed.removeButton,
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

/** The parts of the row a brand can change: its corners and its type. */
function getThemedStyles({ borderRadius, typography, font }: Theme) {
  const caption: TextStyle = {
    fontFamily: typography.caption.fontFamily,
    fontSize: typography.caption.fontSize,
    lineHeight: typography.caption.lineHeight,
  }
  return {
    container: { borderRadius: borderRadius.l } as ViewStyle,
    iconContainer: { borderRadius: borderRadius.l } as ViewStyle,
    fileName: {
      ...font('body', fontWeight.medium),
      fontSize: typography.small.fontSize,
      lineHeight: typography.small.lineHeight,
    } as TextStyle,
    statusText: caption,
    sizeText: caption,
    removeButton: { borderRadius: borderRadius.m } as ViewStyle,
  }
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    padding: spacing[12],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[12],
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    minWidth: 0,
    gap: spacing[2],
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIcon: {
    marginRight: spacing[4],
  },
  removeButton: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressContainer: {
    marginTop: spacing[10],
  },
})
