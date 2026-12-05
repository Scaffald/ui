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
import { colors, type ResolvedThemeMode } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { borderRadius, borderWidth } from '../../tokens/borders'
import { typography } from '../../tokens/typography'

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
export const fieldSizes: Record<FieldSize, FieldSizeConfig> = {
  sm: {
    height: 36,
    paddingHorizontal: spacing[10],
    gap: spacing[6],
    iconSize: 16,
    text: typography.small,
  },
  md: {
    height: 40,
    paddingHorizontal: spacing[12],
    gap: spacing[8],
    iconSize: 16,
    text: typography.body,
  },
  lg: {
    height: 44,
    paddingHorizontal: spacing[12],
    gap: spacing[8],
    iconSize: 18,
    text: typography.body,
  },
}

/** Corner radius of every field box (the interface radius step). */
export const fieldRadius = borderRadius.l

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
export function getFieldPalette(theme: ResolvedThemeMode): FieldPalette {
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
export function getFieldFocusRing(theme: ResolvedThemeMode, error = false): string {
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
export function getFieldBorderColor(theme: ResolvedThemeMode, state: FieldBoxState): string {
  const p = getFieldPalette(theme)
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
  options: { multiline?: boolean } = {}
): ViewStyle {
  const s = fieldSizes[size]
  const p = getFieldPalette(theme)
  const ring =
    Platform.OS === 'web' && state.focused && !state.disabled
      ? getFieldFocusRing(theme, state.error)
      : undefined

  return {
    flexDirection: 'row',
    alignItems: options.multiline ? 'flex-start' : 'center',
    minHeight: s.height,
    paddingHorizontal: s.paddingHorizontal,
    paddingVertical: options.multiline ? spacing[8] : 0,
    gap: s.gap,
    borderRadius: fieldRadius,
    borderWidth: borderWidth.thin,
    borderColor: getFieldBorderColor(theme, state),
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
  options: { disabled?: boolean; placeholder?: boolean } = {}
): TextStyle {
  const p = getFieldPalette(theme)
  const t = fieldSizes[size].text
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
export function getFieldLabelStyle(theme: ResolvedThemeMode, disabled = false): TextStyle {
  const p = getFieldPalette(theme)
  return {
    fontFamily: typography.smallMedium.fontFamily,
    fontSize: typography.smallMedium.fontSize,
    fontWeight: typography.smallMedium.fontWeight,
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
  tone: 'default' | 'error' | 'disabled' = 'default'
): TextStyle {
  const p = getFieldPalette(theme)
  return {
    fontFamily: typography.small.fontFamily,
    fontSize: typography.small.fontSize,
    fontWeight: typography.small.fontWeight,
    lineHeight: typography.small.lineHeight,
    letterSpacing: 0,
    color: tone === 'error' ? p.error : p.helper,
  }
}
