/**
 * The surface language for cards, panels and overlays (Scaffald/SaaS#1483).
 *
 * One answer, shared by Card, SelectionCard, Popover, Modal, Sheet, Tooltip,
 * Toast and Alert, to four questions every floating or grouped surface asks:
 *
 * 1. **What is it filled with?** A white sheet in light. In dark, `bg.muted`,
 *    one step up from the page, because a shadow cannot lift anything off a
 *    near-black ground: lightness does that job. Inputs (`bg.dark.subtle`)
 *    then sit one step below the surface they are on, the inset the design
 *    asks for.
 * 2. **What edges it?** A hairline, always. `border.default` in light; in dark
 *    the `muted` step, because `border.dark.default` is a 3:1 control border
 *    and draws a box round every card when used as a divider.
 * 3. **How high is it?** Four levels and no more: `flat` (grouped content, no
 *    shadow), `raised` (a card that wants a touch of lift), `overlay` (a
 *    popover, menu, toast: lifted off whatever is under it), `modal` (a
 *    dialog or sheet over a scrim).
 * 4. **How does it move?** Overlays fade and travel a few pixels in 200 ms and
 *    leave in 150 ms, ease-out. Nothing bounces, nothing scales past 0.98.
 *
 * Everything here reads the resolved theme: no `.light.` pins.
 */

import { Platform, type ViewStyle } from 'react-native'
import { duration } from '../../tokens/animations'
import { borderWidth } from '../../tokens/borders'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { defaultTheme, type Theme } from '../../theme/createTheme'

export type SurfaceLevel = 'flat' | 'raised' | 'overlay' | 'modal'

/** The fill of a card or panel. */
export function getSurfaceFill(theme: ResolvedThemeMode, { colors }: Theme = defaultTheme): string {
  return theme === 'dark' ? colors.bg.dark.muted : colors.bg.light.default
}

/** The hairline that edges a card or divides its sections. */
export function getSurfaceHairline(theme: ResolvedThemeMode, { colors }: Theme = defaultTheme): string {
  return theme === 'dark' ? colors.border.dark.muted : colors.border.light.default
}

/** A quieter divider inside a surface: header and footer rules. */
export function getSurfaceDivider(theme: ResolvedThemeMode, { colors }: Theme = defaultTheme): string {
  return theme === 'dark' ? colors.border.dark.subtle : colors.border.light.subtle
}

/** Fill for an interactive surface under the pointer. */
export function getSurfaceHoverFill(theme: ResolvedThemeMode, { colors }: Theme = defaultTheme): string {
  return theme === 'dark' ? colors.bg.dark.emphasis : colors.bg.light.subtle
}

/** Fill for an interactive surface while pressed. */
export function getSurfacePressedFill(theme: ResolvedThemeMode, { colors }: Theme = defaultTheme): string {
  return theme === 'dark' ? colors.bg.dark.active : colors.bg.light.muted
}

/** The scrim behind a modal surface. One value for every dialog, sheet and alert. */
export function getScrimColor(theme: ResolvedThemeMode, { colors }: Theme = defaultTheme): string {
  return colors.bg[theme].overlay
}

type ShadowKey = 'xs' | 's' | 'm' | 'l' | 'xl'

/** A platform shadow from the shadow scale: boxShadow on web, shadow* on native. */
export function getShadowStyle(key: ShadowKey | 'none', tokens: Theme = defaultTheme): ViewStyle {
  if (key === 'none') return {}
  const { boxShadows, shadows } = tokens
  if (Platform.OS === 'web') return { boxShadow: boxShadows[key] } as ViewStyle
  const s = shadows[key]
  return {
    shadowColor: s.shadowColor,
    shadowOffset: s.shadowOffset,
    shadowOpacity: s.shadowOpacity,
    shadowRadius: s.shadowRadius,
    elevation: s.elevation,
  }
}

const LEVEL_SHADOW: Record<SurfaceLevel, ShadowKey | 'none'> = {
  flat: 'none',
  raised: 's',
  overlay: 'l',
  modal: 'xl',
}

/** The web box-shadow string for a level ('none' when flat). */
export function getLevelBoxShadow(level: SurfaceLevel, tokens: Theme = defaultTheme): string {
  const key = LEVEL_SHADOW[level]
  return key === 'none' ? 'none' : tokens.boxShadows[key]
}

/**
 * The full surface for a level: fill, hairline, radius and shadow. Callers add
 * padding and layout. A modal in light drops the hairline, since the scrim and
 * the shadow already separate it; everything else keeps it.
 */
export function getSurfaceStyle(
  theme: ResolvedThemeMode,
  level: SurfaceLevel,
  tokens: Theme = defaultTheme
): ViewStyle {
  const { colors, borderRadius } = tokens
  const hairline =
    level === 'raised'
      ? colors.border[theme].subtle
      : level === 'modal' && theme === 'light'
        ? undefined
        : getSurfaceHairline(theme, tokens)
  return {
    backgroundColor: getSurfaceFill(theme, tokens),
    borderRadius: borderRadius.l,
    ...(hairline ? { borderWidth: borderWidth.thin, borderColor: hairline } : null),
    ...getShadowStyle(LEVEL_SHADOW[level], tokens),
  }
}

// ----------------------------------------------------------------------------
// Focus-visible
// ----------------------------------------------------------------------------

let lastModality: 'keyboard' | 'pointer' = 'pointer'
let modalityListening = false

function listenForModality(): void {
  if (modalityListening || Platform.OS !== 'web' || typeof document === 'undefined') return
  modalityListening = true
  const onKey = (e: KeyboardEvent) => {
    if (e.metaKey || e.altKey || e.ctrlKey) return
    lastModality = 'keyboard'
  }
  const onPointer = () => {
    lastModality = 'pointer'
  }
  document.addEventListener('keydown', onKey, true)
  document.addEventListener('pointerdown', onPointer, true)
  document.addEventListener('mousedown', onPointer, true)
}

/**
 * True when focus arrived from the keyboard, as `:focus-visible` means it. A
 * clicked card should not grow a ring; a tabbed-to one must.
 */
export function isFocusVisible(): boolean {
  listenForModality()
  return lastModality === 'keyboard'
}

/** Install the modality listeners early so the first Tab is seen. */
listenForModality()

/**
 * The focus ring: a 2px gap in the page colour, then 2px of the focus teal.
 * Pass the surface's own shadow to keep it under the ring. Web only; native
 * focus is the platform's.
 */
export function getFocusRingStyle(
  theme: ResolvedThemeMode,
  visible: boolean,
  baseShadow = 'none',
  { colors }: Theme = defaultTheme,
): ViewStyle {
  if (Platform.OS !== 'web') return {}
  if (!visible) return baseShadow === 'none' ? {} : ({ boxShadow: baseShadow } as ViewStyle)
  const ring = `0 0 0 2px ${colors.bg[theme].default}, 0 0 0 4px ${colors.border[theme].focus}`
  return { boxShadow: baseShadow === 'none' ? ring : `${ring}, ${baseShadow}` } as ViewStyle
}

// ----------------------------------------------------------------------------
// Motion
// ----------------------------------------------------------------------------

/** Restrained motion for surfaces. */
export const surfaceMotion = {
  /** Overlay entrance. */
  enter: duration.fast,
  /** Overlay exit: quicker than the entrance. */
  exit: duration.faster,
  /** Hover and press colour changes. */
  state: duration.faster,
  /** How far an overlay travels as it enters, in px. */
  travel: 4,
  /** CSS easing for web transitions. */
  easing: 'cubic-bezier(0.215, 0.61, 0.355, 1)',
} as const

/** Web-only colour transition for an interactive surface. */
export function getStateTransition(): ViewStyle {
  if (Platform.OS !== 'web') return {}
  const t = `${surfaceMotion.state}ms ${surfaceMotion.easing}`
  return {
    transition: `background-color ${t}, border-color ${t}, box-shadow ${t}, opacity ${t}`,
  } as unknown as ViewStyle
}
