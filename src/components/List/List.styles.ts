/**
 * List component styles
 * All styles mapped from Figma Forsured Design System
 */

import type { ViewStyle, TextStyle } from 'react-native'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { defaultTheme, type Theme } from '../../theme/createTheme'

/**
 * List style configuration interface
 */
export interface ListStyleConfig {
  container: ViewStyle
  title: TextStyle
  content: ViewStyle
}

/**
 * Get list styles based on theme
 */
export function getListStyles(
  theme: ResolvedThemeMode = 'light',
  gap: number = 12,
  divided = false,
  /** From `useThemeTokens()`: the brand's colours and typefaces. */
  { colors, typographyVariants }: Theme = defaultTheme
): ListStyleConfig {
  return {
    // On the page ground: the list has no surface of its own.
    container: {
      flexDirection: 'column',
    },
    // A section label, quieter than the items it heads.
    title: {
      fontFamily: typographyVariants.paragraphSMedium.fontFamily,
      fontSize: typographyVariants.paragraphSMedium.fontSize,
      fontWeight: typographyVariants.paragraphSMedium.fontWeight as TextStyle['fontWeight'],
      lineHeight: typographyVariants.paragraphSMedium.lineHeight,
      color: colors.text[theme].tertiary,
      marginBottom: divided ? spacing[4] : spacing[12],
    },
    content: {
      flexDirection: 'column',
      // Divided lists space items with padding around each rule instead.
      gap: divided ? 0 : gap,
    },
  }
}
