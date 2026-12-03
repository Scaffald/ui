/**
 * FileUploadProgress component
 * Visual progress indicator for file upload
 *
 * @example
 * ```tsx
 * import { FileUploadProgress } from '@scaffald/ui'
 *
 * <FileUploadProgress progress={40} />
 * <FileUploadProgress progress={75} color="#8b5cf6" height={6} />
 * ```
 */

import { View, StyleSheet } from 'react-native'
import type { FileUploadProgressProps } from './FileUpload.types'
import { colors } from '../../tokens/colors'
import { borderRadius } from '../../tokens/borders'
import { useThemeContext } from '../../theme'

/**
 * FileUploadProgress component
 */
export function FileUploadProgress({
  progress,
  color,
  height = 4,
  style,
}: FileUploadProgressProps) {
  const { theme } = useThemeContext()
  // The interactive teal, tuned per theme (#983)
  const fill = color ?? colors.fg[theme].selected
  // Clamp progress between 0 and 100
  const clampedProgress = Math.max(0, Math.min(100, progress))

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clampedProgress) }}
      style={[
        styles.container,
        {
          height,
          backgroundColor: colors.bg[theme].emphasis,
        },
        style,
      ]}
    >
      <View
        style={[
          styles.progress,
          {
            width: `${clampedProgress}%`,
            backgroundColor: fill,
          },
        ]}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: borderRadius.max,
    overflow: 'hidden',
  },
  progress: {
    height: '100%',
    borderRadius: borderRadius.max,
  },
})
