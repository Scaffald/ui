/**
 * ErrorState – error display with optional retry
 * Use when operations fail and need to communicate errors.
 *
 * Same anatomy as EmptyState. The tone lives in the glyph tile (the error
 * ramp's soft wash) and nowhere else: the title is the primary ink rather
 * than a red headline, so a failed panel reads as calm information with a
 * way forward. Technical detail sits in a quiet monospace block that reads
 * the theme (it was a fixed `error[50]` box — a pink slab in dark mode).
 */

import { Text, View } from 'react-native'
import { AlertCircle, RotateCw } from 'lucide-react-native'
import { Button } from '../Button'
import { spacing } from '../../tokens/spacing'
import { borderWidth } from '../../tokens/borders'
import { useThemeContext } from '../../theme'
import { getStatusTone } from '../StatusIndicator/statusTone'
import type { ErrorStateProps } from './States.types'
import {
  getStateMetrics,
  StateDescription,
  StateTile,
  StateTitle,
  stateContainer,
} from './stateAnatomy'

export function ErrorState({
  icon,
  title,
  description,
  error,
  retry,
  retryText = 'Retry',
  size = 'md',
  headingLevel,
  fill = true,
  style,
  testID,
}: ErrorStateProps) {
  const { theme, tokens } = useThemeContext()
  const { colors, borderRadius, fontFamily, fontSize, lineHeight } = tokens
  const tone = getStatusTone('error', theme, tokens)
  const m = getStateMetrics(tokens)[size]
  const errorMessage = error instanceof Error ? error.message : (error as string | undefined)

  return (
    <View
      testID={testID}
      accessibilityRole="alert"
      style={[
        stateContainer(size),
        // Fills a sized parent and centres in it, as before; a content-sized
        // parent gets the size's own padding.
        fill && { flex: 1, minHeight: size === 'sm' ? undefined : size === 'lg' ? 320 : 240 },
        style,
      ]}
    >
      {icon ? (
        <View style={{ marginBottom: m.gapIcon }}>{icon}</View>
      ) : (
        <StateTile size={size} bg={tone.softBg} border="transparent">
          <AlertCircle size={m.glyph} color={tone.icon} strokeWidth={2} />
        </StateTile>
      )}
      <StateTitle size={size} theme={theme} headingLevel={headingLevel}>
        {title}
      </StateTitle>
      {description ? (
        <StateDescription size={size} theme={theme}>
          {description}
        </StateDescription>
      ) : null}
      {errorMessage ? (
        <View
          style={{
            marginTop: m.gapActions,
            maxWidth: 480,
            alignSelf: 'center',
            backgroundColor: colors.bg[theme].subtle,
            borderWidth: borderWidth.thin,
            borderColor: theme === 'dark' ? colors.border.dark.subtle : colors.border.light.default,
            borderRadius: borderRadius.m,
            paddingVertical: spacing[8],
            paddingHorizontal: spacing[12],
          }}
        >
          <Text
            selectable
            style={{
              fontFamily: fontFamily.mono,
              fontSize: fontSize.xs,
              lineHeight: lineHeight.xs,
              color: colors.text[theme].secondary,
            }}
          >
            {errorMessage}
          </Text>
        </View>
      ) : null}
      {retry && (
        <View style={{ marginTop: m.gapActions }}>
          <Button
            variant="outline"
            color="gray"
            size={size === 'sm' ? 'sm' : 'md'}
            iconStart={RotateCw}
            onPress={retry}
          >
            {retryText}
          </Button>
        </View>
      )}
    </View>
  )
}
