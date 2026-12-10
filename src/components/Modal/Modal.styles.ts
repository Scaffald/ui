/**
 * Modal component style functions
 */

import type { ViewStyle, DimensionValue } from 'react-native'
import { Platform, StyleSheet } from 'react-native'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { defaultTheme, type Theme } from '../../theme/createTheme'
import { getScrimColor, getSurfaceStyle, surfaceMotion } from '../Card/surface'

export interface ModalStyleConfig {
  overlay: ViewStyle
  backdrop: ViewStyle
  container: ViewStyle
}

export function getModalStyles(
  theme: ResolvedThemeMode = 'light',
  width: number | string = 520,
  tokens: Theme = defaultTheme
): ModalStyleConfig {
  const scrim = getScrimColor(theme, tokens)

  return {
    overlay: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      // A phone keeps a 16px gutter round the dialog.
      padding: spacing[16],
      backgroundColor: scrim,
    },
    backdrop: {
      ...StyleSheet.absoluteFill,
      backgroundColor: scrim,
    },
    container: {
      width: width as DimensionValue,
      maxWidth: '100%',
      maxHeight: '85%',
      overflow: 'hidden',
      // The modal level of the shared surface language: card fill, 7px
      // corners, the deepest shadow; a hairline in dark, where the shadow
      // cannot be seen.
      ...getSurfaceStyle(theme, 'modal', tokens),
      ...(Platform.OS === 'web'
        ? ({
            transition: `opacity ${surfaceMotion.enter}ms ${surfaceMotion.easing}, transform ${surfaceMotion.enter}ms ${surfaceMotion.easing}`,
          } as unknown as ViewStyle)
        : null),
    },
  }
}
