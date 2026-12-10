/**
 * Border tokens — the SCF prototype's three-step interface radius scale.
 *
 *   INTERFACE  2 (sm) · 4 (md) · 7 (lg)
 *
 * The prototype keeps corners nearly square and separates with hairline rules
 * and whitespace instead. Our app had drifted the other way: ~350 literal
 * `borderRadius:` sites across a dozen values, 8/12/16 most common, so
 * neighbouring cards rounded differently.
 *
 * The iOS-26 radii below are NOT part of that scale and are not drift. They
 * belong to native sheets, alerts and context menus, where the platform sets
 * the shape. Leave them alone; never reach for them to round a card.
 *
 * All values are in pixels.
 */

/**
 * The scale itself — three interface steps and the pill. Prefer these when
 * adding a radius; the named `borderRadius` keys below are aliases onto them
 * and every alias from `l` up is the same 7px on purpose (Scaffald/SaaS#1006):
 * a component exposing a "radius" prop should map its names onto these steps,
 * not onto literals, and should not promise sizes the scale does not have.
 *
 *   sm 2   — chips, tags, checkboxes, inline code, focus-ring-tight things
 *   md 4   — buttons, segmented controls, menu items, small controls
 *   lg 7   — field boxes (inputs, selects, text areas — `fieldRadius` in
 *            `components/Input/field.ts`), cards, panels, sheets-in-page,
 *            popovers, modals
 *   full   — avatars, pills, toggles, status dots
 *
 * Inputs were listed under `md` here while every field drew at 7; the code was
 * right and the comment was not (Scaffald/SaaS#1538).
 */
export const radiusScale = {
  sm: 2,
  md: 4,
  lg: 7,
  full: 999,
} as const

/**
 * Border radius scale (named aliases — see `radiusScale` for the real steps)
 */
export const borderRadius = {
  none: 0, // radius-none
  xxxs: 2, // radius-xxxs
  xxs: 2, // radius-xxs  (was 3)
  xs: 4, // radius-xs
  s: 4, // radius-s     (was 5)
  m: 4, // radius-m     (was 6)
  l: 7, // radius-l     (was 8)
  xl: 7, // radius-xl    (was 10)
  xxl: 7, // radius-xxl   (was 12)
  xxxl: 7, // radius-xxxl  (was 16)
  xxxxl: 7, // radius-xxxxl (was 24)
  max: 999, // radius-max (fully rounded/pill shape)

  // iOS 26 specific radii
  /** iOS 26 sheet/alert top corner radius (34px) */
  sheet: 34,
  /** iOS 26 context menu quick action button radius (20px) */
  menuAction: 20,
  /** iOS 26 alert text field container radius (26px) */
  alertField: 26,
  /** iOS 26 context menu container radius (30px) */
  menuContainer: 30,
  /** iOS 26 pill button radius (100px) */
  pill: 100,
} as const

/**
 * Named border radius for semantic usage
 * Provides convenient aliases matching common naming conventions
 *
 * **`radius.sm` is 4, `radiusScale.sm` is 2.** The two objects name different
 * things: `radius` is the old t-shirt alias list (xxxs…4xl) snapped onto the
 * scale, so its `sm`/`md` both land on the 4px step and `lg` and up on 7;
 * `radiusScale` is the scale itself, whose three steps are sm 2 · md 4 · lg 7.
 * `radius.sm` cannot move to 2 without retightening every caller, so it stays.
 * For new code use `radiusScale` and read the step you mean:
 *
 *   2px  radiusScale.sm   (= radius.xxxs / radius.xxs)
 *   4px  radiusScale.md   (= radius.xs / radius.sm / radius.md)
 *   7px  radiusScale.lg   (= radius.lg … radius['4xl'])
 */
export const radius = {
  none: borderRadius.none, // 0
  xxxs: borderRadius.xxxs, // 2
  xxs: borderRadius.xxs, // 2
  xs: borderRadius.xs, // 4
  sm: borderRadius.s, // 4  — NOT radiusScale.sm (2); see the note above
  md: borderRadius.m, // 4
  lg: borderRadius.l, // 7
  xl: borderRadius.xl, // 7
  '2xl': borderRadius.xxl, // 7
  '3xl': borderRadius.xxxl, // 7
  '4xl': borderRadius.xxxxl, // 7
  full: borderRadius.max, // 999 (pill shape)

  // iOS 26 aliases
  sheet: borderRadius.sheet, // 34 (action sheet / alert)
  menuAction: borderRadius.menuAction, // 20 (context menu quick action)
  alertField: borderRadius.alertField, // 26 (alert text field)
  menuContainer: borderRadius.menuContainer, // 30 (menu container)
  pill: borderRadius.pill, // 100 (pill button)
} as const

/**
 * Border width scale
 */
export const borderWidth = {
  none: 0,
  thin: 1,
  medium: 2,
  thick: 3,
  heavy: 4,
} as const

/**
 * Border style values
 */
export const borderStyle = {
  solid: 'solid' as const,
  dashed: 'dashed' as const,
  dotted: 'dotted' as const,
  none: 'none' as const,
} as const

/**
 * Common border combinations
 */
export const borders = {
  none: {
    borderWidth: borderWidth.none,
    borderStyle: borderStyle.none,
  },
  thin: {
    borderWidth: borderWidth.thin,
    borderStyle: borderStyle.solid,
  },
  medium: {
    borderWidth: borderWidth.medium,
    borderStyle: borderStyle.solid,
  },
  thick: {
    borderWidth: borderWidth.thick,
    borderStyle: borderStyle.solid,
  },
} as const

export type RadiusScaleToken = keyof typeof radiusScale
export type BorderRadiusToken = keyof typeof borderRadius
export type RadiusToken = keyof typeof radius
export type BorderWidthToken = keyof typeof borderWidth
export type BorderStyleToken = keyof typeof borderStyle
