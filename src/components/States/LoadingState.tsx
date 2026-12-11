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
import { fontWeight } from '../../tokens/typography'
import { useThemeContext } from '../../theme'
import type { LoadingStateProps } from './States.types'

export function LoadingState({
  message,
  size = 'md',
  fullScreen = false,
  style,
  testID,
}: LoadingStateProps) {
  const { theme, tokens } = useThemeContext()
  const { colors, fontSize, lineHeight } = tokens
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
      {/* This region is the progress bar; a second one inside it would be read twice. */}
      <View aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <Spinner size={spinnerSize} color="primary" />
      </View>
      {message ? (
        <Text
          accessibilityLiveRegion="polite"
          style={{
            ...tokens.font('body', fontWeight.medium),
            fontSize: size === 'sm' ? fontSize.sm : fontSize.md,
            lineHeight: size === 'sm' ? lineHeight.sm : lineHeight.md,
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
