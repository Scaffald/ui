/**
 * Button component styles
 * All styles mapped from Figma Forsured Design System
 */

import type { ViewStyle, TextStyle } from 'react-native'
import { Platform } from 'react-native'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { defaultTheme, type Theme } from '../../theme/createTheme'
import { spacing } from '../../tokens/spacing'
import { borderRadius } from '../../tokens/borders'
import { fontSize, fontWeight, lineHeight } from '../../tokens/typography'
import type { ButtonColor, ButtonVariant, ButtonSize, ButtonStyleConfig } from './Button.types'
import { glassVibrantColors } from '../../tokens/glass'
import { accentFill, neutralStates } from './interaction'

/**
 * Button size matrix — one 8px step per size, every value on the token scale.
 *
 *   size  height  pad-x  gap  icon  label
 *   sm    36      12     6    16    12.5 / 19
 *   md    44      16     8    18    14 / 22   (the default; the 44pt touch target, SC-36)
 *   lg    52      20     8    20    14 / 22
 *
 * The side that carries an icon gives back 4px of padding (`padIcon`), the way
 * a glyph's own side bearing already reads as space — without it a leading
 * icon looks pushed in from the edge. Icon-only buttons are square.
 */
const sizeConfig = {
  sm: {
    height: 36,
    minWidth: 36,
    paddingHorizontal: spacing[12],
    padIcon: spacing[8],
    paddingVertical: spacing[0],
    gap: spacing[6],
    iconSize: 16,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
  },
  md: {
    height: 44,
    minWidth: 44,
    paddingHorizontal: spacing[16],
    padIcon: spacing[12],
    paddingVertical: spacing[0],
    gap: spacing[8],
    iconSize: 18,
    fontSize: fontSize.md,
    lineHeight: lineHeight.md,
  },
  lg: {
    height: 52,
    minWidth: 52,
    paddingHorizontal: spacing[20],
    padIcon: spacing[16],
    paddingVertical: spacing[0],
    gap: spacing[8],
    iconSize: 20,
    fontSize: fontSize.md,
    lineHeight: lineHeight.md,
  },
} as const

/**
 * Icon/loading indicator size per button size.
 * Use for start/end icons and loading indicator so they fit inside the button.
 */
export function getButtonIconSize(size: ButtonSize): number {
  const validSize: ButtonSize = sizeConfig[size] ? size : 'md'
  return sizeConfig[validSize].iconSize
}

/**
 * Horizontal padding for the start and end of a classic (non-iOS) button,
 * trimmed by 4px on the side that carries an icon.
 */
export function getButtonPadding(
  size: ButtonSize,
  hasStartIcon: boolean,
  hasEndIcon: boolean
): { paddingLeft: number; paddingRight: number } {
  const cfg = sizeConfig[size] ?? sizeConfig.md
  return {
    paddingLeft: hasStartIcon ? cfg.padIcon : cfg.paddingHorizontal,
    paddingRight: hasEndIcon ? cfg.padIcon : cfg.paddingHorizontal,
  }
}

/**
 * iOS 26 button size configurations from Figma
 * - Small: 28px height, 15px font, pill shape
 * - Medium: 34px height, 15px font, pill shape
 * - Large: 50px height, 17px font, 12px radius (text) or circle (icon-only)
 */
const iosSizeConfig = {
  sm: {
    height: 28,
    minWidth: 28,
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 3,
    iconSize: 15,
    fontSize: 15,
    lineHeight: 20,
    borderRadius: 1000, // pill
  },
  md: {
    height: 34,
    minWidth: 34,
    paddingHorizontal: 14,
    paddingVertical: 7,
    gap: 3,
    iconSize: 15,
    fontSize: 15,
    lineHeight: 20,
    borderRadius: 1000, // pill
  },
  lg: {
    height: 50,
    minWidth: 50,
    paddingHorizontal: 20,
    paddingVertical: 14,
    gap: 4,
    iconSize: 17,
    fontSize: 17,
    lineHeight: 22,
    borderRadius: 12, // rounded rect for text, 500 for icon-only
  },
} as const

/** Whether a variant is iOS 26 style */
function isIOSVariant(variant: ButtonVariant): boolean {
  return variant === 'bordered-prominent' || variant === 'bordered' || variant === 'borderless'
}

/**
 * Get button styles based on variant, color, size, state, and theme
 */
export function getButtonStyles(
  color: ButtonColor,
  variant: ButtonVariant,
  size: ButtonSize,
  disabled: boolean,
  iconOnly: boolean,
  theme: ResolvedThemeMode = 'light',
  destructive: boolean = false,
  /** From `useControlScale()`: grows the height with the system text size. */
  controlScale: number = 1,
  /** From `useThemeTokens()`: the brand's colours and typefaces. */
  tokens: Theme = defaultTheme
): ButtonStyleConfig {
  // Use iOS size config for iOS variants
  if (isIOSVariant(variant)) {
    const validSize: ButtonSize = iosSizeConfig[size] ? size : 'md'
    const sizeStyles = iosSizeConfig[validSize]

    const baseContainer: ViewStyle = {
      height: sizeStyles.height * controlScale,
      minWidth: iconOnly ? sizeStyles.minWidth : undefined,
      paddingHorizontal: iconOnly ? 0 : sizeStyles.paddingHorizontal,
      paddingVertical: sizeStyles.paddingVertical,
      borderRadius: iconOnly && size === 'lg' ? 500 : sizeStyles.borderRadius,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: sizeStyles.gap,
      borderWidth: 0,
    }

    const baseText: TextStyle = {
      ...tokens.font('body', '400'), // SF Pro Regular for iOS buttons
      fontSize: sizeStyles.fontSize,
      lineHeight: sizeStyles.lineHeight,
      letterSpacing: size === 'lg' ? -0.43 : -0.23,
      textAlign: 'center',
    }

    return getIOSVariantStyles(variant, disabled, destructive, baseContainer, baseText, sizeStyles.iconSize, theme, tokens)
  }

  // Safety check: ensure size is valid, fallback to 'md' if invalid
  const validSize: ButtonSize = sizeConfig[size] ? size : 'md'
  const sizeStyles = sizeConfig[validSize]

  // Base container styles
  const baseContainer: ViewStyle = {
    height: sizeStyles.height * controlScale,
    minWidth: sizeStyles.minWidth,
    width: iconOnly ? sizeStyles.height * controlScale : undefined,
    paddingHorizontal: iconOnly ? 0 : sizeStyles.paddingHorizontal,
    paddingVertical: sizeStyles.paddingVertical,
    borderRadius: borderRadius.xs,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: sizeStyles.gap,
    // Every classic variant carries a 1px border (transparent where it has no
    // rule) so outline, filled and ghost buttons of one size are the same
    // height and their labels sit on the same baseline in a row.
    borderWidth: 1,
    borderColor: 'transparent',
  }

  // Base text styles
  const baseText: TextStyle = {
    ...tokens.font('body', fontWeight.medium),
    fontSize: sizeStyles.fontSize,
    lineHeight: sizeStyles.lineHeight,
    letterSpacing: 0,
    textAlign: 'center',
  }

  // `destructive` is the error colour on every classic variant.
  const resolvedColor: ButtonColor = destructive ? 'error' : color

  return getVariantStyles(resolvedColor, variant, disabled, baseContainer, baseText, sizeStyles.iconSize, theme, tokens)
}

/**
 * Get variant-specific styles
 */
function getVariantStyles(
  color: ButtonColor,
  variant: ButtonVariant,
  disabled: boolean,
  baseContainer: ViewStyle,
  baseText: TextStyle,
  iconSize: number,
  theme: ResolvedThemeMode,
  tokens: Theme
): ButtonStyleConfig {
  const { colors, shadows } = tokens
  if (variant === 'glass') {
    return getGlassStyles(disabled, baseContainer, baseText, iconSize, theme, tokens)
  }

  const palette = getClassicPalette(color, variant, theme, tokens)

  if (disabled) {
    // Disabled reads as "flat and quiet", not as a faded colour (#1000): the
    // filled kinds drop to a neutral ground with a label that still clears
    // 3:1; the quiet kinds keep their shape and grey their ink.
    const filled = variant === 'filled'
    const subtle = variant === 'light' || variant === 'subtle'
    const ground = filled || subtle ? colors.bg[theme].emphasis : 'transparent'
    const ink = filled || subtle ? colors.text[theme].tertiary : disabledInk(theme, tokens)
    return {
      container: {
        ...baseContainer,
        backgroundColor: ground,
        borderColor: variant === 'outline' ? colors.border[theme].disabled : 'transparent',
      },
      text: { ...baseText, color: ink },
      iconColor: ink,
      hover: {},
      pressed: {},
    }
  }

  return {
    container: {
      ...baseContainer,
      backgroundColor: palette.bg,
      borderColor: palette.border,
      ...(variant === 'filled' ? shadows.button : null),
    },
    text: { ...baseText, color: palette.ink },
    iconColor: palette.ink,
    hover: { backgroundColor: palette.hoverBg, ...(palette.hoverBorder ? { borderColor: palette.hoverBorder } : null) },
    pressed: { backgroundColor: palette.pressedBg, ...(palette.hoverBorder ? { borderColor: palette.hoverBorder } : null) },
  }
}

/** Ink for a disabled outline/ghost label: legible, plainly inactive. */
function disabledInk(theme: ResolvedThemeMode, { colors }: Theme): string {
  return theme === 'dark' ? colors.gray[500] : colors.gray[400]
}

interface ClassicPalette {
  bg: string
  border: string
  ink: string
  hoverBg: string
  pressedBg: string
  hoverBorder?: string
}

/**
 * Colour for every classic variant × colour × theme. Each ramp inverts for
 * dark: the light steps carry on the dark ground, the dark steps disappear
 * into it (the same split the semantic text tokens make).
 */
const BUTTON_COLORS: readonly ButtonColor[] = ['gray', 'primary', 'success', 'error']

/**
 * An unknown `color` (a JS caller, or a story, since stories are not
 * typechecked — #1494) used to index an undefined ramp and throw, taking the
 * whole tree down with it (#1553). Fall back to `primary` and say so in dev.
 */
function resolveButtonColor(color: ButtonColor): ButtonColor {
  if (BUTTON_COLORS.includes(color)) return color
  if (process.env.NODE_ENV !== 'production') {
    console.warn(`[Button] unknown color "${String(color)}"; using "primary". Expected one of: ${BUTTON_COLORS.join(', ')}`)
  }
  return 'primary'
}

function getClassicPalette(
  colorProp: ButtonColor,
  variant: ButtonVariant,
  theme: ResolvedThemeMode,
  tokens: Theme
): ClassicPalette {
  const { colors } = tokens
  const color = resolveButtonColor(colorProp)
  const dark = theme === 'dark'
  const neutral = neutralStates(theme, tokens)

  // Tinted ramps for the colour variants. `ink` is the text step that clears
  // 4.5:1 on the page ground; `tint*` are the washes for subtle/hover states.
  const ramps = {
    primary: colors.primary,
    success: colors.success,
    error: colors.error,
  } as const

  if (variant === 'filled') {
    if (color === 'gray') {
      // Inverted neutral: near-black on light, near-white on dark. On dark it
      // used to stay gray[900] — the page colour — and vanished.
      return dark
        ? { bg: colors.gray[100], border: 'transparent', ink: colors.gray[900], hoverBg: colors.white, pressedBg: colors.gray[200] }
        : { bg: colors.gray[900], border: 'transparent', ink: colors.white, hoverBg: colors.gray[800], pressedBg: colors.gray[700] }
    }
    if (color === 'primary') {
      const accent = accentFill(theme, tokens)
      return { bg: accent.fill, border: 'transparent', ink: accent.on, hoverBg: accent.hover, pressedBg: accent.pressed }
    }
    const ramp = ramps[color]
    return dark
      ? { bg: ramp[500], border: 'transparent', ink: colors.white, hoverBg: ramp[400], pressedBg: ramp[600] }
      : { bg: ramp[600], border: 'transparent', ink: colors.white, hoverBg: ramp[700], pressedBg: ramp[800] }
  }

  if (variant === 'outline') {
    if (color === 'gray') {
      return {
        bg: 'transparent',
        border: dark ? colors.border.dark.default : colors.border.light.muted,
        ink: colors.text[theme].primary,
        hoverBg: neutral.hover,
        pressedBg: neutral.pressed,
        hoverBorder: colors.border[theme].emphasis,
      }
    }
    if (color === 'primary') {
      return {
        bg: 'transparent',
        border: dark ? colors.primary[400] : colors.primary[600],
        ink: colors.text[theme].emphasis,
        hoverBg: colors.bg[theme].selected,
        pressedBg: dark ? colors.primary[800] : colors.primary[100],
      }
    }
    const ramp = ramps[color]
    return {
      bg: 'transparent',
      border: dark ? ramp[400] : ramp[600],
      ink: dark ? ramp[300] : ramp[600],
      hoverBg: dark ? ramp[900] : ramp[50],
      pressedBg: dark ? ramp[800] : ramp[100],
    }
  }

  if (variant === 'light' || variant === 'subtle') {
    if (color === 'gray') {
      return {
        bg: colors.bg[theme].muted,
        border: 'transparent',
        ink: colors.text[theme].primary,
        hoverBg: colors.bg[theme].emphasis,
        pressedBg: colors.bg[theme].active,
      }
    }
    const ramp = ramps[color]
    if (color === 'primary' && dark) {
      // primary[900] is all but black on the dark ground; the selected wash
      // is the teal tint the rest of the kit already uses there.
      return { bg: colors.bg.dark.selected, border: 'transparent', ink: ramp[200], hoverBg: ramp[700], pressedBg: ramp[600] }
    }
    return dark
      ? { bg: ramp[900], border: 'transparent', ink: ramp[200], hoverBg: ramp[800], pressedBg: ramp[700] }
      : { bg: ramp[50], border: 'transparent', ink: ramp[700], hoverBg: ramp[100], pressedBg: ramp[200] }
  }

  // text / ghost — no ground until hovered
  if (color === 'gray') {
    return {
      bg: 'transparent',
      border: 'transparent',
      ink: colors.text[theme].primary,
      hoverBg: neutral.hover,
      pressedBg: neutral.pressed,
    }
  }
  if (color === 'primary') {
    return {
      bg: 'transparent',
      border: 'transparent',
      ink: colors.text[theme].emphasis,
      hoverBg: colors.bg[theme].selected,
      pressedBg: dark ? colors.primary[800] : colors.primary[100],
    }
  }
  const ramp = ramps[color]
  return {
    bg: 'transparent',
    border: 'transparent',
    ink: dark ? ramp[300] : ramp[600],
    hoverBg: dark ? ramp[900] : ramp[50],
    pressedBg: dark ? ramp[800] : ramp[100],
  }
}

/**
 * Glass variant styles — Liquid Glass button with backdrop-blur
 */
function getGlassStyles(
  disabled: boolean,
  baseContainer: ViewStyle,
  baseText: TextStyle,
  _iconSize: number,
  theme: ResolvedThemeMode,
  { colors }: Theme
): ButtonStyleConfig {
  const vibrant = glassVibrantColors[theme]
  const container: ViewStyle = {
    ...baseContainer,
    borderWidth: 1,
    borderColor: colors.border[theme].ghost,
  }

  if (Platform.OS === 'web') {
    (container as Record<string, unknown>).backdropFilter = 'blur(20px)';
    (container as Record<string, unknown>).WebkitBackdropFilter = 'blur(20px)';
    container.backgroundColor = theme === 'dark' ? 'rgba(0, 0, 0, 0.26)' : 'rgba(255, 255, 255, 0.4)';
  } else {
    container.backgroundColor = theme === 'dark' ? 'rgba(0, 0, 0, 0.4)' : 'rgba(255, 255, 255, 0.45)';
  }

  return {
    container,
    text: {
      ...baseText,
      color: disabled ? vibrant.tertiaryText : vibrant.primaryText,
    },
    iconColor: disabled ? vibrant.tertiaryText : vibrant.primaryText,
    hover: {
      backgroundColor: theme === 'dark' ? 'rgba(0, 0, 0, 0.35)' : 'rgba(255, 255, 255, 0.55)',
    },
    pressed: {
      backgroundColor: theme === 'dark' ? 'rgba(0, 0, 0, 0.45)' : 'rgba(255, 255, 255, 0.65)',
    },
  }
}




// ============================================================================
// iOS 26 Variant Styles
// ============================================================================

/**
 * Get iOS 26 variant-specific styles (bordered-prominent, bordered, borderless)
 */
function getIOSVariantStyles(
  variant: ButtonVariant,
  disabled: boolean,
  destructive: boolean,
  baseContainer: ViewStyle,
  baseText: TextStyle,
  _iconSize: number,
  theme: ResolvedThemeMode,
  { colors }: Theme
): ButtonStyleConfig {
  const accent = destructive
    ? colors.accents[theme].red
    : colors.accents[theme].blue

  if (variant === 'bordered-prominent') {
    // Solid accent background, white text
    const bg = disabled
      ? (theme === 'light' ? 'rgba(120, 120, 128, 0.16)' : 'rgba(120, 120, 128, 0.32)')
      : accent
    const textColor = disabled
      ? colors.labelsVibrant[theme].tertiary
      : colors.white

    return {
      container: { ...baseContainer, backgroundColor: bg },
      text: { ...baseText, color: textColor, fontWeight: '510' as TextStyle['fontWeight'] },
      iconColor: textColor,
      hover: { backgroundColor: disabled ? bg : (destructive ? '#E0303E' : '#0077E0'), opacity: disabled ? 1 : 0.9 },
      pressed: { backgroundColor: disabled ? bg : (destructive ? '#CC2A35' : '#006ACC'), opacity: disabled ? 1 : 0.85 },
    }
  }

  if (variant === 'bordered') {
    // Subtle fill background, accent text
    const bg = colors.fills[theme].secondary
    const textColor = disabled ? colors.labelsVibrant[theme].tertiary : accent

    return {
      container: { ...baseContainer, backgroundColor: bg },
      text: { ...baseText, color: textColor, fontWeight: '510' as TextStyle['fontWeight'] },
      iconColor: textColor,
      hover: { backgroundColor: disabled ? bg : colors.fills[theme].primary },
      pressed: { backgroundColor: disabled ? bg : colors.fills[theme].primary, opacity: 0.85 },
    }
  }

  // borderless — no background, accent text
  const textColor = disabled ? colors.labelsVibrant[theme].tertiary : accent

  return {
    container: { ...baseContainer, backgroundColor: 'transparent' },
    text: { ...baseText, color: textColor },
    iconColor: textColor,
    hover: { backgroundColor: disabled ? 'transparent' : (theme === 'light' ? 'rgba(0, 0, 0, 0.04)' : 'rgba(255, 255, 255, 0.06)') },
    pressed: { backgroundColor: disabled ? 'transparent' : (theme === 'light' ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.1)') },
  }
}
