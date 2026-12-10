/**
 * Field anatomy — the one source of truth for how a form control looks.
 *
 * Input, TextArea, the select triggers (ResponsiveSelect, SearchSelect,
 * Dropdown's `field` variant), PhoneNumberInput and the date field all draw
 * their box from here, so a column of mixed controls lines up: same height
 * per size, same radius, same surface, same border, same focus ring, same
 * label and helper type. Before this each control carried its own copy and
 * they had drifted (radius 4 vs 7, height 40 vs 44, a light-only prefix
 * block in dark mode — Scaffald/SaaS#1027).
 *
 * Everything reads the resolved theme; nothing pins `.light.`.
 *
 * Anatomy, top to bottom:
 *   label  [required *] [note]        12.5 / medium / text.secondary
 *   ↕ 6
 *   ┌ addon ┬ icon · value · icon ┐   height 36 / 40 / 44, radius 7, 1px border
 *   ↕ 6
 *   helper or error text              12.5 / regular / text.tertiary | fg.error
 */

import { Platform, type TextStyle, type ViewStyle } from 'react-native'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { borderWidth } from '../../tokens/borders'
import { defaultTheme, type Theme } from '../../theme/createTheme'

export type FieldSize = 'sm' | 'md' | 'lg'

export interface FieldSizeConfig {
  /** Outer height of the control box (border included). */
  height: number
  paddingHorizontal: number
  /** Gap between icon, value and trailing icon. */
  gap: number
  iconSize: number
  text: TextStyle
}

/**
 * Size matrix. `sm` matches Button `sm` (36) and `lg` matches Button `md`/`lg`
 * (44, the touch-target floor), so a field and a button in one row share a
 * baseline. `md` stays at the incumbent 40 so existing forms keep their rhythm.
 */
/**
 * The size matrix under a theme: the text of each size is the theme's, so a
 * brand's typeface and type scale reach every field. Cached per theme, so the
 * same theme always gives the same object.
 */
const sizesByTheme = new WeakMap<Theme, Record<FieldSize, FieldSizeConfig>>()

export function getFieldSizes(tokens: Theme = defaultTheme): Record<FieldSize, FieldSizeConfig> {
  const cached = sizesByTheme.get(tokens)
  if (cached) return cached
  const { typography } = tokens
  const sizes: Record<FieldSize, FieldSizeConfig> = {
    sm: {
      height: 36,
      paddingHorizontal: spacing[10],
      gap: spacing[6],
      iconSize: 16,
      text: typography.small as TextStyle,
    },
    md: {
      height: 40,
      paddingHorizontal: spacing[12],
      gap: spacing[8],
      iconSize: 16,
      text: typography.body as TextStyle,
    },
    lg: {
      height: 44,
      paddingHorizontal: spacing[12],
      gap: spacing[8],
      iconSize: 18,
      text: typography.body as TextStyle,
    },
  }
  sizesByTheme.set(tokens, sizes)
  return sizes
}

/** The size matrix in the kit's own type. Under a brand, use `getFieldSizes(tokens)`. */
export const fieldSizes: Record<FieldSize, FieldSizeConfig> = getFieldSizes(defaultTheme)

/** Corner radius of every field box (the interface radius step) under a theme. */
export function getFieldRadius(tokens: Theme = defaultTheme): number {
  return tokens.borderRadius.l
}

/** The kit's own field radius. Under a brand, use `getFieldRadius(tokens)`. */
export const fieldRadius = getFieldRadius(defaultTheme)

/** Vertical gap between label, control and helper text. */
export const fieldStackGap = spacing[6]

/** Motion for border / ring changes: quick and quiet. */
export const fieldTransition =
  'border-color 120ms ease-out, box-shadow 120ms ease-out, background-color 120ms ease-out'

export interface FieldPalette {
  background: string
  backgroundDisabled: string
  border: string
  borderHover: string
  borderFocus: string
  borderError: string
  borderDisabled: string
  text: string
  textDisabled: string
  placeholder: string
  icon: string
  iconDisabled: string
  label: string
  labelDisabled: string
  required: string
  helper: string
  error: string
  addonBackground: string
  addonText: string
}

/**
 * Colours for a field in the given theme.
 *
 * The surface is one step *below* the card it sits on in dark mode
 * (`bg.dark.subtle` under `bg.dark.muted` cards) so a field reads as inset;
 * in light mode it is white on the warm page. Hover strengthens the border by
 * one step of the warm grey ramp in either theme.
 */
export function getFieldPalette(
  theme: ResolvedThemeMode,
  { colors }: Theme = defaultTheme
): FieldPalette {
  const dark = theme === 'dark'
  return {
    background: dark ? colors.bg.dark.subtle : colors.bg.light.default,
    backgroundDisabled: colors.bg[theme].disabled,
    border: colors.border[theme].default,
    borderHover: dark ? colors.border.dark.emphasis : colors.border.light.muted,
    borderFocus: colors.border[theme].focus,
    borderError: colors.border[theme].error,
    borderDisabled: colors.border[theme].disabled,
    text: colors.text[theme].primary,
    textDisabled: colors.text[theme].disabled,
    placeholder: colors.text[theme].tertiary,
    icon: colors.icon[theme].muted,
    iconDisabled: colors.icon[theme].disabled,
    label: colors.text[theme].secondary,
    labelDisabled: colors.text[theme].disabled,
    required: colors.fg[theme].error,
    helper: colors.text[theme].tertiary,
    error: colors.fg[theme].error,
    addonBackground: colors.bg[theme].muted,
    addonText: colors.text[theme].tertiary,
  }
}

/** `#rrggbb` → `rgba(r, g, b, a)`. Leaves anything else untouched. */
export function withAlpha(hex: string, alpha: number): string {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex)
  if (!m) return hex
  const [r, g, b] = [m[1], m[2], m[3]].map((h) => Number.parseInt(h, 16))
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

/**
 * The focus ring: a 3px halo in the focus (or error) colour, outside the
 * border. Web only — native draws focus with the border colour alone.
 */
export function getFieldFocusRing(
  theme: ResolvedThemeMode,
  error = false,
  { colors }: Theme = defaultTheme
): string {
  const base = error ? colors.border[theme].error : colors.border[theme].focus
  return `0 0 0 3px ${withAlpha(base, theme === 'dark' ? 0.35 : 0.22)}`
}

export interface FieldBoxState {
  focused?: boolean
  hovered?: boolean
  error?: boolean
  disabled?: boolean
}

/**
 * Border colour for a field box in a given state. Precedence: disabled, then
 * error, then focus, then hover.
 */
export function getFieldBorderColor(
  theme: ResolvedThemeMode,
  state: FieldBoxState,
  tokens: Theme = defaultTheme
): string {
  const p = getFieldPalette(theme, tokens)
  if (state.disabled) return p.borderDisabled
  if (state.error) return p.borderError
  if (state.focused) return p.borderFocus
  if (state.hovered) return p.borderHover
  return p.border
}

/**
 * The box itself: height, padding, radius, surface, border, and on web the
 * transition and focus ring. Use for anything that should read as a field.
 */
export function getFieldBoxStyle(
  theme: ResolvedThemeMode,
  size: FieldSize,
  state: FieldBoxState,
  options: { multiline?: boolean } = {},
  tokens: Theme = defaultTheme
): ViewStyle {
  const s = getFieldSizes(tokens)[size]
  const p = getFieldPalette(theme, tokens)
  const ring =
    Platform.OS === 'web' && state.focused && !state.disabled
      ? getFieldFocusRing(theme, state.error, tokens)
      : undefined

  return {
    flexDirection: 'row',
    alignItems: options.multiline ? 'flex-start' : 'center',
    minHeight: s.height,
    paddingHorizontal: s.paddingHorizontal,
    paddingVertical: options.multiline ? spacing[8] : 0,
    gap: s.gap,
    borderRadius: getFieldRadius(tokens),
    borderWidth: borderWidth.thin,
    borderColor: getFieldBorderColor(theme, state, tokens),
    backgroundColor: state.disabled ? p.backgroundDisabled : p.background,
    ...(Platform.OS === 'web'
      ? ({
          transition: fieldTransition,
          cursor: state.disabled ? 'not-allowed' : undefined,
          boxShadow: ring ?? 'none',
        } as unknown as ViewStyle)
      : null),
  }
}

/** The value (or placeholder-coloured) text inside a field box. */
export function getFieldTextStyle(
  theme: ResolvedThemeMode,
  size: FieldSize,
  options: { disabled?: boolean; placeholder?: boolean } = {},
  tokens: Theme = defaultTheme
): TextStyle {
  const p = getFieldPalette(theme, tokens)
  const t = getFieldSizes(tokens)[size].text
  return {
    fontFamily: t.fontFamily,
    fontSize: t.fontSize,
    fontWeight: t.fontWeight,
    lineHeight: t.lineHeight,
    letterSpacing: 0,
    color: options.disabled ? p.textDisabled : options.placeholder ? p.placeholder : p.text,
  }
}

/** Label above a field. */
export function getFieldLabelStyle(
  theme: ResolvedThemeMode,
  disabled = false,
  tokens: Theme = defaultTheme
): TextStyle {
  const { typography } = tokens
  const p = getFieldPalette(theme, tokens)
  return {
    fontFamily: typography.smallMedium.fontFamily,
    fontSize: typography.smallMedium.fontSize,
    fontWeight: typography.smallMedium.fontWeight as TextStyle['fontWeight'],
    lineHeight: typography.smallMedium.lineHeight,
    letterSpacing: 0,
    color: disabled ? p.labelDisabled : p.label,
  }
}

/**
 * Helper or error text below a field.
 *
 * The `disabled` tone is accepted for compatibility and reads as `default`:
 * helper text under a disabled field explains why it is locked, so it keeps
 * the helper colour instead of the disabled one (Scaffald/SaaS#1539).
 */
export function getFieldHelperStyle(
  theme: ResolvedThemeMode,
  tone: 'default' | 'error' | 'disabled' = 'default',
  tokens: Theme = defaultTheme
): TextStyle {
  const { typography } = tokens
  const p = getFieldPalette(theme, tokens)
  return {
    fontFamily: typography.small.fontFamily,
    fontSize: typography.small.fontSize,
    fontWeight: typography.small.fontWeight as TextStyle['fontWeight'],
    lineHeight: typography.small.lineHeight,
    letterSpacing: 0,
    color: tone === 'error' ? p.error : p.helper,
  }
}
