/**
 * ModalHeader component style functions
 */

import type { ViewStyle, TextStyle } from 'react-native'
import { colors } from '../../tokens/colors'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { borderRadius, borderWidth } from '../../tokens/borders'
import { typography } from '../../tokens/typography'
import { getSurfaceDivider, getSurfaceFill, getSurfaceHairline } from '../Card/surface'
import type { ModalHeaderOrientation } from './ModalHeader.types'

export interface ModalHeaderStyleConfig {
  container: ViewStyle
  iconContainer: ViewStyle
  textContainer: ViewStyle
  title: TextStyle
  description: TextStyle
  closeButton: ViewStyle
  closeIconColor: string
}

export function getModalHeaderStyles(
  orientation: ModalHeaderOrientation = 'left',
  theme: ResolvedThemeMode = 'light'
): ModalHeaderStyleConfig {
  // Header, content and actions share a 24px side inset so every edge in the
  // dialog lines up. The right inset leaves room for the 32px close target.
  const baseContainer: ViewStyle = {
    flexDirection: 'column',
    alignItems: orientation === 'center' ? 'center' : 'flex-start',
    paddingLeft: spacing[24],
    paddingRight: orientation === 'center' ? spacing[24] : spacing[48],
    paddingTop: spacing[20],
    paddingBottom: spacing[16],
    borderBottomWidth: borderWidth.thin,
    borderBottomColor: getSurfaceDivider(theme),
    backgroundColor: getSurfaceFill(theme),
    gap: spacing[12],
    position: 'relative',
  }

  // Icon container (40px, the card corner, hairline)
  const iconContainer: ViewStyle = {
    width: spacing[40],
    height: spacing[40],
    borderRadius: borderRadius.l,
    borderWidth: borderWidth.thin,
    borderColor: getSurfaceHairline(theme),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: getSurfaceFill(theme),
  }

  // Text container
  const textContainer: ViewStyle = {
    flexDirection: 'column',
    alignItems: orientation === 'center' ? 'center' : 'flex-start',
    gap: spacing[4],
  }

  // Title text (20px medium, line-height 28px)
  const title: TextStyle = {
    fontFamily: typography.subtitleMedium.fontFamily,
    fontSize: typography.subtitleMedium.fontSize,
    fontWeight: typography.subtitleMedium.fontWeight,
    lineHeight: typography.subtitleMedium.lineHeight,
    color: colors.text[theme].primary,
    textAlign: orientation === 'center' ? 'center' : 'left',
  }

  // Description text (14px regular, line-height 20px)
  const description: TextStyle = {
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.fontSize,
    fontWeight: typography.body.fontWeight,
    lineHeight: typography.body.lineHeight,
    color: colors.text[theme].secondary,
    textAlign: orientation === 'center' ? 'center' : 'left',
  }

  // Close button (24px, positioned absolute top-right)
  const closeButton: ViewStyle = {
    position: 'absolute',
    top: spacing[16],
    right: spacing[16],
    width: spacing[32],
    height: spacing[32],
    borderRadius: borderRadius.m,
    justifyContent: 'center',
    alignItems: 'center',
  }

  const closeIconColor = colors.icon[theme].muted

  return {
    container: baseContainer,
    iconContainer,
    textContainer,
    title,
    description,
    closeButton,
    closeIconColor,
  }
}
