/**
 * LoadingState – loading indicator with optional message
 * Use for async operations in progress.
 *
 * The full-screen scrim reads the theme (it was a fixed white wash, a white
 * flash over every dark screen), and the region announces itself as busy.
 */

import { Text, View } from 'react-native'
import { Spinner } from '../Spinner'
import { spacing } from '../../tokens/spacing'
import { colors } from '../../tokens/colors'
import { fontFamily, fontSize, fontWeight, lineHeight } from '../../tokens/typography'
import { useThemeContext } from '../../theme'
import type { LoadingStateProps } from './States.types'

export function LoadingState({
  message,
  size = 'md',
  fullScreen = false,
  style,
  testID,
}: LoadingStateProps) {
  const { theme } = useThemeContext()
  const spinnerSize = size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : 'md'

  return (
    <View
      testID={testID}
      accessibilityRole="progressbar"
      accessibilityLabel={message ?? 'Loading'}
      accessibilityState={{ busy: true }}
      aria-busy
      style={[
        {
          alignItems: 'center',
          justifyContent: 'center',
          gap: spacing[12],
          padding: spacing[24],
          minHeight: size === 'sm' ? 96 : 200,
        },
        fullScreen && {
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 9999,
          flex: 1,
          backgroundColor: colors.bg[theme].glassThick,
        },
        style,
      ]}
    >
      <Spinner size={spinnerSize} color="primary" />
      {message ? (
        <Text
          accessibilityLiveRegion="polite"
          style={{
            fontFamily: fontFamily.body,
            fontSize: size === 'sm' ? fontSize.sm : fontSize.md,
            lineHeight: size === 'sm' ? lineHeight.sm : lineHeight.md,
            fontWeight: fontWeight.medium,
            color: colors.text[theme].tertiary,
            textAlign: 'center',
          }}
        >
          {message}
        </Text>
      ) : null}
    </View>
  )
}
