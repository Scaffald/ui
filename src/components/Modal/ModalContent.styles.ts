/**
 * ModalContent component style functions
 */

import type { ViewStyle } from 'react-native'
import { getSurfaceFill } from '../Card/surface'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { defaultTheme, type Theme } from '../../theme/createTheme'
import type { ModalContentVariant } from './ModalContent.types'

export interface ModalContentStyleConfig {
  container: ViewStyle
}

export function getModalContentStyles(
  _variant: ModalContentVariant = 'default',
  theme: ResolvedThemeMode = 'light',
  tokens: Theme = defaultTheme
): ModalContentStyleConfig {
  // Base container styles
  // Padding: 24px horizontal, 20px vertical (from Figma specs)
  const baseContainer: ViewStyle = {
    paddingHorizontal: spacing[24],
    paddingVertical: spacing[20],
    backgroundColor: getSurfaceFill(theme, tokens),
    // Shrink inside a Modal capped at maxHeight, so the content scrolls and
    // the header and actions stay on screen (native Yoga defaults to 0).
    flexShrink: 1,
  }

  return {
    container: baseContainer,
  }
}
