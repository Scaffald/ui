/**
 * AppearanceThemeCard styles
 */

import type { ViewStyle, TextStyle } from 'react-native'
import { spacing } from '../../tokens/spacing'
import { Platform } from 'react-native'
import {
  getStateTransition,
  getSurfaceDivider,
  getSurfaceFill,
  getSurfaceHairline,
} from '../Card/surface'
import type {
  AppearanceThemeCardStyleConfig,
  AppearanceThemeCardVariant,
} from './AppearanceThemeCard.types'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { defaultTheme, type Theme } from '../../theme/createTheme'

export function getAppearanceThemeCardStyles(
  theme: ResolvedThemeMode,
  _variant: AppearanceThemeCardVariant,
  selected: boolean,
  /** From `useThemeContext().tokens`: the brand's tokens. */
  tokens: Theme = defaultTheme
): AppearanceThemeCardStyleConfig {
  const { colors, borderRadius, fontSize, lineHeight, typography } = tokens
  // The card corner and hairline of every other surface. Selected is the
  // interactive teal (#983): a teal edge, doubled by a 1px ring on web so the
  // border width never changes and nothing shifts. Native has no ring, so it
  // takes the 2px border instead.
  const container: ViewStyle = {
    width: 160,
    borderRadius: borderRadius.l,
    overflow: 'hidden',
    backgroundColor: getSurfaceFill(theme, tokens),
    borderWidth: selected && Platform.OS !== 'web' ? 2 : 1,
    borderColor: selected ? colors.border[theme].selected : getSurfaceHairline(theme, tokens),
    ...(selected && Platform.OS === 'web'
      ? ({ boxShadow: `0 0 0 1px ${colors.border[theme].selected}` } as ViewStyle)
      : null),
    ...getStateTransition(),
  }

  // The preview fills the card's top edge; the card's corner clips it.
  const preview: ViewStyle = {
    width: '100%',
    height: 100,
    overflow: 'hidden',
    borderBottomWidth: 1,
    borderBottomColor: getSurfaceDivider(theme, tokens),
  }

  const previewLight: ViewStyle = {
    backgroundColor: colors.gray[50],
  }

  const previewDark: ViewStyle = {
    backgroundColor: colors.gray[900],
  }

  const previewSystem: ViewStyle = {
    // System shows split between light and dark
    flexDirection: 'row',
  }

  const label: TextStyle = {
    fontFamily: typography.bodyMedium.fontFamily,
    fontSize: fontSize.md,
    fontWeight: typography.bodyMedium.fontWeight as TextStyle['fontWeight'],
    lineHeight: lineHeight.md,
    // The label sat flush against the card's left and bottom edges (#1090).
    paddingHorizontal: spacing[12],
    paddingVertical: spacing[8],
    color: selected ? colors.text[theme].emphasis : colors.text[theme].primary,
  }

  return {
    container,
    preview,
    previewLight,
    previewDark,
    previewSystem,
    label,
  }
}
