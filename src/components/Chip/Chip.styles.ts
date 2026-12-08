/**
 * Chip styles — the prototype's near-square `.tag`, as a control.
 *
 *   size  height  pad-x  gap  icon  label
 *   sm    24      8      4    12    11 / 17
 *   md    28      10     6    14    12.5 / 19
 *   lg    32      12     6    16    14 / 22
 *
 * Tones (neutral / accent / attention / outline) colour an unselected chip;
 * `selected` always reads as the teal accent tag (#983: selection is
 * interaction, so it is teal, never amber). Every colour reads the theme.
 */

import type { ViewStyle, TextStyle } from 'react-native'
import { StyleSheet } from 'react-native'
import { colors } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { borderRadius } from '../../tokens/borders'
import { fontSize, fontWeight, lineHeight, typography } from '../../tokens/typography'
import type { ResolvedThemeMode } from '../../tokens/colors'
import type { ChipSize, ChipTone } from './Chip.types'
import { focusRingStyle, neutralStates } from '../Button/interaction'

export const staticStyles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    // Near-square, like the prototype's `.tag` — the pill went with #861's
    // quiet surfaces; a tag is a label, not a button.
    borderRadius: borderRadius.xxs,
    borderWidth: 1,
  },
  /** @deprecated The focus ring is `focusRingStyle` from the controls family. */
  focusRing: {
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  text: {
    fontFamily: typography.bodyMedium.fontFamily,
    fontWeight: fontWeight.medium,
    textAlign: 'center',
  },
  closeButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.xxs,
    marginRight: -spacing[4],
  },
  /** @deprecated The close glyph is a drawn icon now. */
  closeIconContainer: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  /** @deprecated The close glyph is a drawn icon now. */
  closeIconLine: {
    position: 'absolute',
    width: 10,
    height: 1.5,
    borderRadius: 0.75,
  },
  /** @deprecated */
  closeIconLine1: {
    transform: [{ rotate: '45deg' }],
  },
  /** @deprecated */
  closeIconLine2: {
    transform: [{ rotate: '-45deg' }],
  },
})

const sizeConfigs = {
  sm: {
    height: 24,
    paddingHorizontal: spacing[8],
    paddingVertical: spacing[0],
    fontSize: fontSize.xxs,
    lineHeight: lineHeight.xxs,
    iconSize: 12,
    gap: spacing[4],
  },
  md: {
    height: 28,
    paddingHorizontal: spacing[10],
    paddingVertical: spacing[0],
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    iconSize: 14,
    gap: spacing[6],
  },
  lg: {
    height: 32,
    paddingHorizontal: spacing[12],
    paddingVertical: spacing[0],
    fontSize: fontSize.md,
    lineHeight: lineHeight.md,
    iconSize: 16,
    gap: spacing[6],
  },
}

interface ChipPalette {
  bg: string
  border: string
  ink: string
  hoverBg: string
  pressedBg: string
}

/** Ground, rule and ink for a chip in one tone/selection, per theme. */
export function getChipPalette(
  theme: ResolvedThemeMode,
  selected: boolean,
  tone: ChipTone = 'neutral'
): ChipPalette {
  const dark = theme === 'dark'
  if (selected || tone === 'accent') {
    return dark
      ? { bg: colors.bg.dark.selected, border: colors.primary[600], ink: colors.primary[200], hoverBg: colors.primary[800], pressedBg: colors.primary[700] }
      : { bg: colors.primary[50], border: colors.primary[300], ink: colors.primary[700], hoverBg: colors.primary[100], pressedBg: colors.primary[200] }
  }
  if (tone === 'attention') {
    return dark
      ? { bg: colors.warning[900], border: colors.warning[700], ink: colors.warning[300], hoverBg: colors.warning[800], pressedBg: colors.warning[700] }
      : { bg: colors.warning[100], border: colors.warning[300], ink: colors.warning[800], hoverBg: colors.warning[200], pressedBg: colors.warning[300] }
  }
  const neutral = neutralStates(theme)
  if (tone === 'outline') {
    return {
      bg: 'transparent',
      border: dark ? colors.primary[300] : colors.primary[600],
      ink: colors.text[theme].emphasis,
      hoverBg: colors.bg[theme].selected,
      pressedBg: dark ? colors.primary[800] : colors.primary[100],
    }
  }
  return {
    bg: colors.bg[theme].default,
    border: colors.border[theme].default,
    ink: colors.text[theme].primary,
    hoverBg: neutral.hover,
    pressedBg: neutral.pressed,
  }
}

export function getChipStyles(
  size: ChipSize,
  theme: ResolvedThemeMode,
  selected: boolean,
  isHovered: boolean,
  isFocused: boolean,
  disabled: boolean,
  tone: ChipTone = 'neutral',
  isPressed = false,
  /** From `useControlScale()`: grows the height with the system text size. */
  controlScale = 1
): ViewStyle[] {
  const sizeConfig = sizeConfigs[size]
  const palette = getChipPalette(theme, selected, tone)
  const ground = disabled
    ? palette.bg
    : isPressed
      ? palette.pressedBg
      : isHovered
        ? palette.hoverBg
        : palette.bg

  const styles: ViewStyle[] = [
    staticStyles.chip,
    {
      height: sizeConfig.height * controlScale,
      paddingHorizontal: sizeConfig.paddingHorizontal,
      paddingVertical: sizeConfig.paddingVertical,
      gap: sizeConfig.gap,
      backgroundColor: ground,
      borderColor: palette.border,
    },
  ]

  if (isFocused && !disabled) styles.push(focusRingStyle(theme))
  if (disabled) styles.push({ opacity: 0.5 })

  return styles
}

export function getChipTextStyles(
  size: ChipSize,
  theme: ResolvedThemeMode,
  selected: boolean,
  _disabled: boolean,
  tone: ChipTone = 'neutral'
): TextStyle[] {
  const sizeConfig = sizeConfigs[size]
  return [
    staticStyles.text,
    {
      fontSize: sizeConfig.fontSize,
      lineHeight: sizeConfig.lineHeight,
      color: getChipPalette(theme, selected, tone).ink,
    },
  ]
}

export function getChipSizeConfig(size: ChipSize) {
  return sizeConfigs[size]
}
