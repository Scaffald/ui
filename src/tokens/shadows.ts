/**
 * Shadow, elevation and focus-ring tokens.
 *
 * Elevation shadows are tinted with gray[900], the warm near-black, at low
 * opacity, so a lifted surface reads as resting on the warm ground rather than
 * floating over a cold grey haze. Compatible with web (`boxShadows`, CSS
 * strings) and React Native (`shadows`, shadowOffset/shadowOpacity/…).
 *
 * Dark mode: a warm-black shadow on a warm-black page is invisible. Surfaces in
 * dark separate by a lighter fill plus a hairline. `themedBoxShadows.dark`
 * carries that hairline (a 1px white-at-6% ring) with a deeper black shadow,
 * so the same elevation name reads in both themes.
 *
 * Focus: see `focusRing` at the bottom. Keyboard focus is teal (the interactive
 * accent, #983) and must clear 3:1 against the page in both themes
 * (WCAG 2.4.11 / 1.4.11).
 */

import { colors } from './colors'

/** gray[900], the warm near-black every elevation shadow is tinted with */
const shadowColor = colors.gray[900]

/**
 * React Native shadow definitions. Each mirrors the `boxShadows` string of the
 * same name; `elevation` is the Android approximation.
 */
export const shadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0, // Android elevation
  },

  // Extra small shadow - shadow-xs
  // gray[900] @ 5%, Offset: (0, 1), Radius: 2, Spread: 0
  xs: {
    shadowColor,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 13 / 255, // 13/255 ≈ 0.051
    shadowRadius: 2,
    elevation: 1,
  },

  // Small shadow - shadow-s
  // gray[900] @ 8%, Offset: (0, 1), Radius: 3, Spread: 0
  s: {
    shadowColor,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 20 / 255, // 20/255 ≈ 0.078
    shadowRadius: 3,
    elevation: 2,
  },

  // Medium shadow - shadow-m
  // gray[900] @ 8%, Offset: (0, 4), Radius: 6, Spread: -1
  m: {
    shadowColor,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 20 / 255, // 20/255 ≈ 0.078
    shadowRadius: 6,
    elevation: 4,
  },

  // Large shadow - shadow-l
  // gray[900] @ 8%, Offset: (0, 10), Radius: 15, Spread: -3
  l: {
    shadowColor,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 20 / 255, // 20/255 ≈ 0.078
    shadowRadius: 15,
    elevation: 8,
  },

  // Extra large shadow - shadow-xl
  // gray[900] @ 10%, Offset: (0, 20), Radius: 25, Spread: -5
  xl: {
    shadowColor,
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 26 / 255, // 26/255 ≈ 0.102
    shadowRadius: 25,
    elevation: 12,
  },

  // Extra extra large shadow - shadow-xxl
  // gray[900] @ 25%, Offset: (0, 25), Radius: 50, Spread: -12
  xxl: {
    shadowColor,
    shadowOffset: { width: 0, height: 25 },
    shadowOpacity: 64 / 255, // 64/255 ≈ 0.251
    shadowRadius: 50,
    elevation: 16,
  },

  // Button shadow - button-shadow
  // gray[900] @ 4%, Offset: (0, 1), Radius: 2, Spread: 0
  button: {
    shadowColor,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 10 / 255, // 10/255 ≈ 0.039
    shadowRadius: 2,
    elevation: 1,
  },

  // Tabs shadow - tabs-shadow
  // gray[900] @ 5%, Offset: (0, 1), Radius: 3, Spread: 0
  tabs: {
    shadowColor,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 13 / 255, // 13/255 ≈ 0.051
    shadowRadius: 3,
    elevation: 2,
  },

  // Focus ring — native approximation of boxShadows.focusBase. Native has no
  // spread, so prefer a border-colour focus indicator there (focusRing.*.color).
  focusBase: {
    shadowColor: colors.primary[400], // teal — clears 3:1 on every page ground
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 0, // Pure spread, no blur
    elevation: 0,
    // Note: React Native doesn't support spread radius well.
    // For web, use boxShadows.focusBase which includes both shadows.
    // For React Native, consider using border-based focus indicators.
  },

  // Field focus halo — native approximation of boxShadows.focusPrimary
  focusPrimary: {
    shadowColor: colors.primary[400], // teal halo
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 0, // Pure spread, no blur
    elevation: 0,
    // Note: React Native doesn't support spread radius well.
    // For web, use boxShadows.focusPrimary which includes both shadows.
    // For React Native, consider using border-based focus indicators.
  },

  // Field error halo — native approximation of boxShadows.focusError
  focusError: {
    shadowColor: colors.error[400], // terracotta halo
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 0, // Pure spread, no blur
    elevation: 0,
    // Note: React Native doesn't support spread radius well.
    // For web, use boxShadows.focusError which includes both shadows.
    // For React Native, consider using border-based focus indicators.
  },

  // Soft wide-diffused shadow - lighter and more airy than shadow-m
  // Wide diffusion creates a floating, open feel for dashboard/profile cards
  soft: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 20,
    elevation: 3,
  },

  // Glass card shadow - native fallback for platforms without backdrop-filter
  // Subtle, diffused shadow that pairs with semi-transparent backgrounds
  glass: {
    shadowColor: shadowColor,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },

  // Liquid Glass elevated shadow - native equivalent for floating glass panels
  glassElevated: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 32,
    elevation: 8,
  },

  // iOS 26 sheet/alert/menu shadow: 0px 8px 40px rgba(0,0,0,0.12)
  iosSheet: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 40,
    elevation: 10,
  },

  // Legacy aliases for backward compatibility
  sm: {
    shadowColor,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 20 / 255, // Matches shadow-s
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 20 / 255, // Matches shadow-m
    shadowRadius: 6,
    elevation: 4,
  },
  lg: {
    shadowColor,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 20 / 255, // Matches shadow-l
    shadowRadius: 15,
    elevation: 8,
  },
  '2xl': {
    shadowColor,
    shadowOffset: { width: 0, height: 25 },
    shadowOpacity: 64 / 255, // Matches shadow-xxl
    shadowRadius: 50,
    elevation: 16,
  },
} as const

/**
 * Web-specific box-shadow CSS strings
 * Use these for web-only components or when React Native Web doesn't support shadow props
 * Format: offsetX offsetY blurRadius spreadRadius color
 */
export const boxShadows = {
  none: 'none',

  // Extra small shadow - shadow-xs
  xs: '0 1px 2px 0 rgba(22, 17, 13, 0.051)', // #16110d0d

  // Small shadow - shadow-s
  s: '0 1px 3px 0 rgba(22, 17, 13, 0.078)', // #16110d14

  // Medium shadow - shadow-m
  m: '0 4px 6px -1px rgba(22, 17, 13, 0.078)', // #16110d14, spread: -1

  // Large shadow - shadow-l
  l: '0 10px 15px -3px rgba(22, 17, 13, 0.078)', // #16110d14, spread: -3

  // Extra large shadow - shadow-xl
  xl: '0 20px 25px -5px rgba(22, 17, 13, 0.102)', // #16110d1a, spread: -5

  /**
   * Folder tabs (the SCF prototype's). The selected tab lifts off the strip
   * with a short upward shadow; an unselected one carries an inset shadow at
   * its foot so it reads as sitting a step behind the panel. Web only — the
   * inset form has no native equivalent, and the lift is too subtle to matter
   * there.
   */
  folderTabSelected: '0 -2px 6px rgba(32, 31, 29, 0.10)',
  folderTab: 'inset 0 -8px 10px -8px rgba(32, 31, 29, 0.14)',

  // Extra extra large shadow - shadow-xxl
  xxl: '0 25px 50px -12px rgba(22, 17, 13, 0.251)', // #16110d40, spread: -12

  // Button shadow - button-shadow
  button: '0 1px 2px 0 rgba(22, 17, 13, 0.039)', // #16110d0a

  // Tabs shadow - tabs-shadow
  tabs: '0 1px 3px 0 rgba(22, 17, 13, 0.051)', // #16110d0d

  /**
   * Keyboard focus ring, theme-neutral: a solid 2px primary[400] teal ring.
   * 3.51:1 on white, 3.06:1 on gray[100], 5.34:1 on gray[900], 4.14:1 on
   * gray[750] — it clears the 3:1 focus-indicator floor on every page ground in
   * both themes, which is what a static string has to do.
   *
   * It used to be `4px #ced2da, 2px white` — a cool-grey ring at 1.66:1, and
   * since the first listed shadow paints on top the white "gap" never showed.
   * When you know the theme, prefer `focusRing[theme].boxShadow`, which adds
   * the page-coloured gap.
   *
   * This is the no-theme fallback only, and deliberately not the light focus
   * colour: primary[600] is 2.3:1 on the dark page. No kit component reads it;
   * `getFocusRingStyle` and `getCombinedFocusStyle` fall back to it when the
   * caller passes no theme.
   */
  focusBase: '0 0 0 2px rgba(30, 150, 168, 1)', // primary[400]

  /**
   * Field focus halo: pair with a `border.*.focus` border, which carries the
   * contrast — the halo is the soft "this field is live" cue. Reads on both
   * grounds because it is translucent teal, not white-backed.
   */
  focusPrimary: '0 0 0 3px rgba(30, 150, 168, 0.32)', // primary[400] @ 32%

  /** Field error halo: pair with a `border.*.error` border. */
  focusError: '0 0 0 3px rgba(208, 107, 89, 0.32)', // error[400] @ 32%

  // Soft wide-diffused shadow - wide diffusion for floating card feel
  soft: '0 2px 24px -4px rgba(0, 0, 0, 0.04)',

  // Glass card shadow - subtle diffused shadow for glass card variant
  glass: '0 1px 12px -2px rgba(22, 17, 13, 0.06)',

  // Liquid Glass inset shadow — Control Center panel depth effect (6-layer)
  glassInset: [
    'inset 1px 1px 0px -0.5px #333',
    'inset -1px -1px 0px -0.5px #262626',
    'inset 1px 1px 0.5px -1px white',
    'inset -1px -1px 0.5px -1px white',
    'inset 0px 0px 3px 0px rgba(255, 255, 255, 0.5)',
    'inset 0px 0px 16px 0px #f2f2f2',
  ].join(', '),

  // Liquid Glass elevated shadow — floating glass panel
  glassElevated: '0 8px 32px -4px rgba(0, 0, 0, 0.12), 0 2px 8px -2px rgba(0, 0, 0, 0.08)',

  // iOS 26 sheet/alert/menu shadow
  iosSheet: '0 8px 40px 0 rgba(0, 0, 0, 0.12)',

  // Legacy aliases for backward compatibility
  sm: '0 1px 3px 0 rgba(22, 17, 13, 0.078)', // Matches shadow-s
  md: '0 4px 6px -1px rgba(22, 17, 13, 0.078)', // Matches shadow-m
  lg: '0 10px 15px -3px rgba(22, 17, 13, 0.078)', // Matches shadow-l
  '2xl': '0 25px 50px -12px rgba(22, 17, 13, 0.251)', // Matches shadow-xxl
} as const

/**
 * Elevation levels for semantic naming
 * Maps semantic names to shadow tokens for consistent usage
 */
export const elevation = {
  flat: shadows.none, // No shadow
  raised: shadows.xs, // Slightly elevated (subtle elevation)
  floating: shadows.s, // Floating above (cards, chips)
  modal: shadows.m, // Modal dialogs, dropdowns
  drawer: shadows.l, // Side sheets, drawers
  overlay: shadows.xl, // Large overlays
  topLevel: shadows.xxl, // Top-level overlays, maximum elevation

  // Legacy aliases for backward compatibility
  sm: shadows.s,
  md: shadows.m,
  lg: shadows.l,
  '2xl': shadows.xxl,
} as const

/**
 * Theme-aware elevation for web. Same names as `boxShadows`, so a surface can
 * swap `boxShadows.m` for `themedBoxShadows[theme].m` and stay readable in
 * dark: there a hairline ring does the separating and a deeper pure-black
 * shadow does the lifting.
 */
export const themedBoxShadows = {
  light: {
    none: 'none',
    xs: boxShadows.xs,
    s: boxShadows.s,
    m: boxShadows.m,
    l: boxShadows.l,
    xl: boxShadows.xl,
    xxl: boxShadows.xxl,
  },
  dark: {
    none: 'none',
    xs: '0 0 0 1px rgba(255, 255, 255, 0.06), 0 1px 2px 0 rgba(0, 0, 0, 0.4)',
    s: '0 0 0 1px rgba(255, 255, 255, 0.06), 0 1px 3px 0 rgba(0, 0, 0, 0.5)',
    m: '0 0 0 1px rgba(255, 255, 255, 0.07), 0 4px 8px -1px rgba(0, 0, 0, 0.5)',
    l: '0 0 0 1px rgba(255, 255, 255, 0.07), 0 10px 20px -3px rgba(0, 0, 0, 0.55)',
    xl: '0 0 0 1px rgba(255, 255, 255, 0.08), 0 20px 32px -5px rgba(0, 0, 0, 0.6)',
    xxl: '0 0 0 1px rgba(255, 255, 255, 0.08), 0 25px 50px -12px rgba(0, 0, 0, 0.7)',
  },
} as const

/**
 * Keyboard focus ring, per theme (Scaffald/SaaS#1004).
 *
 * Teal is the interactive accent, so focus is teal; the step inverts with the
 * ground the way every teal alias does:
 *
 *   light  primary[600] — 6.73:1 on white, 6.34:1 on gray[50], 5.86:1 on gray[100]
 *   dark   primary[300] — 7.72:1 on gray[900], 7.18:1 on gray[800], 5.98:1 on gray[750]
 *
 * `boxShadow` is a 2px page-coloured gap then a 2px ring, so the ring also
 * reads against a filled control of the same hue. `outline` is the equivalent
 * CSS `outline` shorthand for `:focus-visible` rules (pair with
 * `outlineOffset`). On web the root ThemeProvider also publishes these as CSS
 * custom properties — `--scaffald-focus-ring`, `--scaffald-focus-ring-gap` —
 * so a global stylesheet can follow the theme without a literal.
 *
 * Native has no spread: use `color` as a border colour for the focused state.
 *
 * The colour is `colors.border[theme].focus` — one focus teal per theme, held
 * there (#1538). Do not write a ramp step here.
 */
export const focusRing = {
  light: {
    color: colors.border.light.focus,
    gap: colors.bg.light.default,
    width: 2,
    offset: 2,
    boxShadow: `0 0 0 2px ${colors.bg.light.default}, 0 0 0 4px ${colors.border.light.focus}`,
    outline: `2px solid ${colors.border.light.focus}`,
    outlineOffset: 2,
  },
  dark: {
    color: colors.border.dark.focus,
    gap: colors.bg.dark.default,
    width: 2,
    offset: 2,
    boxShadow: `0 0 0 2px ${colors.bg.dark.default}, 0 0 0 4px ${colors.border.dark.focus}`,
    outline: `2px solid ${colors.border.dark.focus}`,
    outlineOffset: 2,
  },
} as const

export type ShadowToken = keyof typeof shadows
export type BoxShadowToken = keyof typeof boxShadows
export type ElevationToken = keyof typeof elevation
