/**
 * Shared interaction treatment for the actions & controls family
 * (Button, ToolbarButton, TextLink, Chip, SegmentedControl, Toggle, Checkbox,
 * Radio, Slider, NumericStepper, Stepper). Scaffald/SaaS#1483.
 *
 * One focus ring, one accent fill, one motion curve, so every control in the
 * family answers hover, press and keyboard focus the same way:
 *
 * - **Focus** is a 2px ring offset by 2px of the page ground, in
 *   `border[theme].focus` (teal, the interactive accent — #983). It shows on
 *   keyboard focus only (`:focus-visible` semantics), never on a mouse click.
 * - **Accent fill** — the solid teal a checked box, an on switch or a filled
 *   button wears, from `colors.accentFill`. By default `primary[600]` on light;
 *   `primary[500]` on dark, where 600 sits under 3:1 against the ground and so
 *   loses the control's edge. A brand may set either mode outright.
 * - **Motion** is colour only, 100ms ease-out. Nothing bounces or scales.
 */

import { useMemo } from 'react'
import { Platform, type ViewStyle } from 'react-native'
import { defaultTheme, type Theme } from '../../theme/createTheme'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { duration, easing } from '../../tokens/animations'
import { useInteractiveState } from '../../hooks/useInteractiveState'
import { useFocusVisible } from '../../platform/web/useFocusVisible'
import { webStyle } from '../../utils/webStyles'

const isWeb = Platform.OS === 'web'

const curve = `${duration.fastest}ms ${easing.easeOut}`
/** The family's one transition: colour and ring, never layout. */
const MOTION = ['background-color', 'border-color', 'color', 'box-shadow', 'opacity']
  .map((prop) => `${prop} ${curve}`)
  .join(', ')

export interface ControlInteraction {
  /** Pointer is over the control (web only). */
  isHovered: boolean
  /** Focused from the keyboard — draw the ring. Always false on native. */
  isFocusVisible: boolean
  /** Spread on the element that receives focus. */
  interactiveProps: {
    onMouseEnter?: () => void
    onMouseLeave?: () => void
    onFocus?: () => void
    onBlur?: () => void
  }
}

/**
 * Hover + keyboard-only focus for one control. Merges `useInteractiveState`
 * (hover) with `useFocusVisible` (focus-visible), which both want the same
 * onFocus/onBlur slots.
 */
export function useControlInteraction(disabled = false): ControlInteraction {
  const { isHovered, interactiveProps } = useInteractiveState(disabled)
  const { isFocusVisible, focusVisibleProps } = useFocusVisible()

  const merged = useMemo(() => {
    if (!isWeb) return {}
    return {
      onMouseEnter: interactiveProps.onMouseEnter,
      onMouseLeave: interactiveProps.onMouseLeave,
      onFocus: () => {
        interactiveProps.onFocus?.()
        focusVisibleProps.onFocus?.()
      },
      onBlur: () => {
        interactiveProps.onBlur?.()
        focusVisibleProps.onBlur?.()
      },
    }
  }, [interactiveProps, focusVisibleProps])

  return {
    isHovered: isWeb && isHovered && !disabled,
    // useFocusVisible reports any focus as "visible" on native; native draws
    // its own focus treatment, so the ring is web-only.
    isFocusVisible: isWeb && isFocusVisible && !disabled,
    interactiveProps: merged,
  }
}

/** The family's focus ring: 2px of ground, then 2px of teal. Web only. */
export function focusRingStyle(
  theme: ResolvedThemeMode,
  ground?: string,
  { colors }: Theme = defaultTheme
): ViewStyle {
  if (!isWeb) return {}
  const gap = ground ?? colors.bg[theme].default
  return {
    boxShadow: `0 0 0 2px ${gap}, 0 0 0 4px ${colors.border[theme].focus}`,
  } as ViewStyle
}

/**
 * Strip the browser's own outline so the ring above is the only focus
 * treatment, and add the family's colour transition. Web only.
 */
export function controlWebBase(disabled = false): ViewStyle {
  return webStyle({
    outlineStyle: 'none',
    cursor: disabled ? 'not-allowed' : 'pointer',
    transition: MOTION,
    userSelect: 'none',
  })
}

export interface AccentFill {
  /** Resting fill. */
  fill: string
  /** Hovered fill (web). */
  hover: string
  /** Pressed fill. */
  pressed: string
  /** Ink (text, glyph) on the fill. */
  on: string
}

/**
 * The solid accent a checked/on/filled control wears, per theme: the theme's
 * `colors.accentFill`, which follows a brand's `primary` ramp and which a
 * brand can also set outright (a light fill with dark ink in dark mode).
 */
export function accentFill(theme: ResolvedThemeMode, { colors }: Theme = defaultTheme): AccentFill {
  return { ...colors.accentFill[theme] }
}

/**
 * Neutral surface states for quiet controls (outline, ghost, segments):
 * the ground a hovered and a pressed control sits on.
 */
export function neutralStates(
  theme: ResolvedThemeMode,
  { colors }: Theme = defaultTheme
): { hover: string; pressed: string } {
  return { hover: colors.bg[theme].muted, pressed: colors.bg[theme].emphasis }
}

export type SelectionTone = 'primary' | 'gray' | 'error' | 'success'

export interface SelectionColors {
  /** The box/circle/track edge. */
  border: string
  /** The box/circle/track ground. */
  fill: string
  /** The check, dot or thumb. */
  ink: string
}

/**
 * Colours for a selection control's indicator (checkbox box, radio circle,
 * switch track) in one state. Unchecked edges clear 3:1 against the ground
 * (WCAG 1.4.11) — the old `border.light.default` was 1.3:1, a box you could
 * barely find. Checked fills are the family's accent fill.
 */
export function selectionColors(
  theme: ResolvedThemeMode,
  {
    on,
    tone = 'primary',
    error = false,
    disabled = false,
    hovered = false,
    pressed = false,
  }: {
    on: boolean
    tone?: SelectionTone
    error?: boolean
    disabled?: boolean
    hovered?: boolean
    pressed?: boolean
  },
  tokens: Theme = defaultTheme
): SelectionColors {
  const { colors } = tokens
  const dark = theme === 'dark'
  const resolvedTone: SelectionTone = error ? 'error' : tone

  if (disabled) {
    return on
      ? { border: 'transparent', fill: colors.bg[theme].active, ink: colors.bg[theme].default }
      : { border: colors.border[theme].disabled, fill: colors.bg[theme].disabled, ink: colors.bg[theme].default }
  }

  if (!on) {
    const rest = error
      ? colors.border[theme].error
      : dark
        ? colors.border.dark.default
        : colors.gray[400]
    const active = error ? rest : dark ? colors.gray[400] : colors.gray[500]
    return {
      border: hovered || pressed ? active : rest,
      fill: pressed ? neutralStates(theme, tokens).hover : dark ? 'transparent' : colors.white,
      ink: 'transparent',
    }
  }

  if (resolvedTone === 'primary') {
    const accent = accentFill(theme, tokens)
    const fill = pressed ? accent.pressed : hovered ? accent.hover : accent.fill
    return { border: fill, fill, ink: accent.on }
  }
  if (resolvedTone === 'gray') {
    const fill = dark
      ? pressed ? colors.gray[200] : hovered ? colors.white : colors.gray[100]
      : pressed ? colors.gray[700] : hovered ? colors.gray[800] : colors.gray[900]
    return { border: fill, fill, ink: dark ? colors.gray[900] : colors.white }
  }
  const ramp = resolvedTone === 'error' ? colors.error : colors.success
  const fill = dark
    ? pressed ? ramp[600] : hovered ? ramp[400] : ramp[500]
    : pressed ? ramp[800] : hovered ? ramp[700] : ramp[600]
  return { border: fill, fill, ink: colors.white }
}
