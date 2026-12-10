/**
 * ModalActions component style functions
 */

import type { ViewStyle } from 'react-native'
import { getSurfaceDivider, getSurfaceFill } from '../Card/surface'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { defaultTheme, type Theme } from '../../theme/createTheme'
import { borderWidth } from '../../tokens/borders'
import type { ModalActionsOrientation } from './ModalActions.types'

export interface ModalActionsStyleConfig {
  container: ViewStyle
  subActionsContainer: ViewStyle
  buttonsContainer: ViewStyle
}

export function getModalActionsStyles(
  orientation: ModalActionsOrientation = 'center',
  theme: ResolvedThemeMode = 'light',
  tokens: Theme = defaultTheme
): ModalActionsStyleConfig {
  // Base container styles
  const baseContainer: ViewStyle = {
    flexDirection: 'column',
    alignItems: orientation === 'center' ? 'center' : 'flex-end',
    paddingHorizontal: spacing[24],
    paddingVertical: spacing[16],
    borderTopWidth: borderWidth.thin,
    borderTopColor: getSurfaceDivider(theme, tokens),
    backgroundColor: getSurfaceFill(theme, tokens),
    gap: spacing[12],
  }

  // Sub-actions container (optional checkbox, toggle, message, etc.)
  const subActionsContainer: ViewStyle = {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
  }

  // Buttons container
  const buttonsContainer: ViewStyle = {
    width: '100%',
    flexDirection: orientation === 'center' ? 'column' : 'row',
    alignItems: 'stretch',
    justifyContent: orientation === 'center' ? 'center' : 'flex-end',
    gap: spacing[12],
  }

  return {
    container: baseContainer,
    subActionsContainer,
    buttonsContainer,
  }
}
