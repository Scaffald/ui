/**
 * createTheme — the kit in another brand's colours and typefaces.
 *
 * The token modules (`tokens/colors`, `tokens/typography`, `tokens/shadows`)
 * are the kit's own look and stay the source of truth. A theme is those same
 * objects with a brand's colour ramps and font families swapped in:
 *
 * ```tsx
 * const brand = createTheme({
 *   colors: { primary: { 500: '#07877a', 600: '#056f64' } },
 *   fonts: { body: 'Inter', heading: 'Inter' },
 * })
 *
 * <ThemeProvider brand={brand}>…</ThemeProvider>
 * ```
 *
 * How a ramp reaches the semantic tokens. `colors.text`, `colors.bg`,
 * `colors.border`, `colors.fg` and `colors.icon` are written as literal hexes,
 * each one a step of a ramp (`text.light.emphasis` is `primary[600]`). A theme
 * keeps that link: wherever a default token's value is a step of a ramp, the
 * theme's token is the same step of the brand's ramp. The same holds for a
 * ramp colour inside a longer value (`rgba(30, 150, 168, 1)`, a box shadow, a
 * gradient), so focus rings and elevation follow the brand too. A token that
 * is not on any ramp (white, the glass materials) is left as it is.
 *
 * To set one semantic token directly, name it; that wins over the link:
 *
 * ```ts
 * createTheme({ colors: { bg: { light: { subtle: '#f6f4ef' } } } })
 * ```
 *
 * Sizes work the same way. The kit sets all its type on seven steps
 * (`fontScale`) and rounds its corners on three (`radiusScale`); every named
 * size is one of those steps. Change a step and what was written on it
 * follows, with each text style's line height kept in proportion:
 *
 * ```ts
 * createTheme({ fontScale: { step3: 15, step4: 17 }, radii: { md: 6, lg: 12 } })
 * ```
 *
 * `createTheme()` with nothing to change returns `defaultTheme`, whose members
 * are the token modules themselves.
 */

import type { TextStyle } from 'react-native'
import { colors as baseColors } from '../tokens/colors'
import {
  fontFamily as baseFontFamily,
  fontScale as baseFontScale,
  fontSize as baseFontSize,
  lineHeight as baseLineHeight,
  typography as baseTypography,
  typographyVariants as baseTypographyVariants,
} from '../tokens/typography'
import {
  shadows as baseShadows,
  boxShadows as baseBoxShadows,
  themedBoxShadows as baseThemedBoxShadows,
  focusRing as baseFocusRing,
} from '../tokens/shadows'
import {
  borderRadius as baseBorderRadius,
  radius as baseRadius,
  radiusScale as baseRadiusScale,
} from '../tokens/borders'

/**
 * The same shape with every literal widened, so a brand's values fit.
 * `fontWeight` is the exception: widened to `string` it no longer fits a
 * React Native text style, and every read needed a cast. It stays a weight.
 */
export type Widen<T> = T extends string
  ? string
  : T extends number
    ? number
    : T extends boolean
      ? boolean
      : T extends (...args: never[]) => unknown
        ? T
        : { -readonly [K in keyof T]: K extends 'fontWeight' ? TextStyle['fontWeight'] : Widen<T[K]> }

export type DeepPartial<T> = T extends object ? { [K in keyof T]?: DeepPartial<T[K]> } : T

export type ThemeColorTokens = Widen<typeof baseColors>

/** The four faces the kit sets type in. `sans` is an older name for `body`. */
export type FontRole = 'heading' | 'body' | 'serif' | 'mono'

export type FontWeightValue = '400' | '500' | '600' | '700'

/**
 * A font for one role.
 *
 * - A string is a family that carries its own weights (a variable font, or a
 *   family registered once per weight under one name): the kit sets
 *   `fontFamily` to it and keeps asking for `fontWeight`.
 * - A map is one registered face per weight, the way `expo-font` and
 *   `@expo-google-fonts/*` load them (`{ 400: 'Inter_400Regular', 600:
 *   'Inter_600SemiBold' }`). The kit picks the face for the weight it wants
 *   (the nearest one when that weight is missing) and sets `fontWeight` to
 *   `'400'`, so the platform does not embolden a face that is already bold.
 */
export type ThemeFont = string | Partial<Record<FontWeightValue | 400 | 500 | 600 | 700, string>>

export interface ThemeOverrides {
  /** A label for the theme, for debugging and Storybook. */
  name?: string
  /**
   * Any part of `colors`. A ramp (`primary`, `gray`, `error`, …) is merged
   * step by step and the semantic tokens follow it; anything else is set as
   * written.
   */
  colors?: DeepPartial<ThemeColorTokens>
  fonts?: Partial<Record<FontRole, ThemeFont>>
  /**
   * The type scale, by step. A text style set on a step takes the new size and
   * keeps its leading: its line height changes by the same proportion.
   */
  fontScale?: Partial<Record<keyof typeof baseFontScale, number>>
  /**
   * The corner scale, by step (`sm` small controls' insides, `md` controls,
   * `lg` fields and surfaces). `full` is a pill at any size and is not a step.
   */
  radii?: Partial<Record<Exclude<keyof typeof baseRadiusScale, 'full'>, number>>
  /**
   * Any named text style, set outright; applied last. For one style that the
   * scale cannot express (`{ body: { lineHeight: 28 } }`).
   */
  typography?: DeepPartial<Widen<typeof baseTypography>>
}

export interface Theme {
  name: string
  colors: ThemeColorTokens
  /** The family for each role (for a per-weight font, its regular face). */
  fontFamily: Widen<typeof baseFontFamily>
  typography: Widen<typeof baseTypography>
  typographyVariants: Widen<typeof baseTypographyVariants>
  /** The seven type steps, and the named sizes and line heights set on them. */
  fontScale: Widen<typeof baseFontScale>
  fontSize: Widen<typeof baseFontSize>
  lineHeight: Widen<typeof baseLineHeight>
  /** The corner steps, and the named radii set on them. */
  radiusScale: Widen<typeof baseRadiusScale>
  borderRadius: Widen<typeof baseBorderRadius>
  radius: Widen<typeof baseRadius>
  shadows: Widen<typeof baseShadows>
  boxShadows: Widen<typeof baseBoxShadows>
  themedBoxShadows: Widen<typeof baseThemedBoxShadows>
  focusRing: Widen<typeof baseFocusRing>
  /**
   * `fontFamily` and `fontWeight` for text set by hand, where a
   * `typography.*` style does not fit:
   * `{ ...theme.font('body', '600'), fontSize: 13 }`.
   */
  font: (role: FontRole, weight?: FontWeightValue) => { fontFamily: string; fontWeight: FontWeightValue }
}

type Dict = Record<string, unknown>

const HEX = /#[0-9a-f]{6}\b/gi
const RGB_TRIPLE = /(rgba?\(\s*)(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/gi
const WEIGHTS: FontWeightValue[] = ['400', '500', '600', '700']

function isObject(value: unknown): value is Dict {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** A ramp is an object whose keys are all steps: `{ 50: …, 100: …, 900: … }`. */
function isRamp(value: unknown): value is Record<string, string> {
  if (!isObject(value)) return false
  const keys = Object.keys(value)
  return keys.length > 0 && keys.every((key) => /^\d+$/.test(key))
}

function toHex(r: string, g: string, b: string): string {
  return `#${[r, g, b].map((n) => Number(n).toString(16).padStart(2, '0')).join('')}`
}

function toTriple(hex: string): string | null {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex)
  return match ? match.slice(1).map((pair) => parseInt(pair, 16)).join(', ') : null
}

/**
 * Which default hex becomes which brand value. A hex that sits on two ramps
 * belongs to the first (the kit's own ramps come before the wider palette in
 * `colors`), so changing `teal` cannot move a token that was written as
 * `primary`.
 */
function colorSubstitutions(overrides: Dict): Map<string, string> {
  const owner = new Map<string, { ramp: string; step: string }>()
  for (const [ramp, steps] of Object.entries(baseColors)) {
    if (!isRamp(steps)) continue
    for (const [step, hex] of Object.entries(steps)) {
      const key = hex.toLowerCase()
      if (!owner.has(key)) owner.set(key, { ramp, step })
    }
  }
  const swaps = new Map<string, string>()
  for (const [hex, { ramp, step }] of owner) {
    const brandRamp = overrides[ramp]
    const next = isObject(brandRamp) ? brandRamp[step] : undefined
    if (typeof next === 'string' && next.toLowerCase() !== hex) swaps.set(hex, next)
  }
  return swaps
}

function recolor(value: string, swaps: Map<string, string>): string {
  if (swaps.size === 0) return value
  return value
    .replace(HEX, (hex) => swaps.get(hex.toLowerCase()) ?? hex)
    .replace(RGB_TRIPLE, (whole, open: string, r: string, g: string, b: string) => {
      const next = swaps.get(toHex(r, g, b))
      const triple = next ? toTriple(next) : null
      return triple ? `${open}${triple}` : whole
    })
}

interface ResolvedFont {
  family: string
  faces: Partial<Record<FontWeightValue, string>> | null
}

function resolveFont(font: ThemeFont | undefined, fallback: string): ResolvedFont {
  if (font === undefined) return { family: fallback, faces: null }
  if (typeof font === 'string') return { family: font, faces: null }
  const faces: Partial<Record<FontWeightValue, string>> = {}
  for (const weight of WEIGHTS) {
    const face = (font as Record<string, string | undefined>)[weight]
    if (face) faces[weight] = face
  }
  const regular = nearestFace(faces, '400')
  return regular ? { family: regular, faces } : { family: fallback, faces: null }
}

function nearestFace(
  faces: Partial<Record<FontWeightValue, string>>,
  weight: FontWeightValue
): string | undefined {
  const have = WEIGHTS.filter((w) => faces[w])
  if (have.length === 0) return undefined
  const want = Number(weight)
  const nearest = have.reduce((best, w) =>
    Math.abs(Number(w) - want) < Math.abs(Number(best) - want) ? w : best
  )
  return faces[nearest]
}

function normalizeWeight(weight: unknown): FontWeightValue {
  if (weight === 'bold') return '700'
  const value = String(weight ?? '400')
  return (WEIGHTS as string[]).includes(value) ? (value as FontWeightValue) : '400'
}

/** Which default number (a type step, a corner step) becomes which brand value. */
function stepSubstitutions(
  base: Record<string, number>,
  overrides: Record<string, number | undefined> | undefined
): Map<number, number> {
  const swaps = new Map<number, number>()
  for (const [step, value] of Object.entries(base)) {
    const next = overrides?.[step]
    if (typeof next === 'number' && next !== value) swaps.set(value, next)
  }
  return swaps
}

/** A flat table of numbers with each one that is a step moved to the brand's. */
function restep<T extends Record<string, number>>(table: T, swaps: Map<number, number>): Widen<T> {
  const out: Record<string, number> = {}
  for (const [key, value] of Object.entries(table)) out[key] = swaps.get(value) ?? value
  return out as Widen<T>
}

/**
 * The named line heights. Each shares its name with the size it leads
 * (`lineHeight.md` goes with `fontSize.md`), so it moves in proportion when
 * that size does.
 */
function releaded(sizes: Map<number, number>): Theme['lineHeight'] {
  const out: Record<string, number> = {}
  const sizeOf = baseFontSize as Record<string, number | undefined>
  for (const [name, height] of Object.entries(baseLineHeight as Record<string, number>)) {
    const size = sizeOf[name]
    const next = size === undefined ? undefined : sizes.get(size)
    out[name] = next === undefined || size === undefined ? height : Math.round((height * next) / size)
  }
  return out as Theme['lineHeight']
}

const NO_SIZES = new Map<number, number>()

/**
 * Copy a token tree, recolouring every string, re-facing every text style and
 * moving every text style set on a changed type step.
 */
function rebrand<T>(
  value: T,
  swaps: Map<string, string>,
  fontFor: (family: string) => ResolvedFont | undefined,
  sizes: Map<number, number> = NO_SIZES
): Widen<T> {
  const visit = (node: unknown): unknown => {
    if (typeof node === 'string') return recolor(node, swaps)
    if (Array.isArray(node)) return node.map(visit)
    if (!isObject(node)) return node
    const out: Dict = {}
    for (const [key, child] of Object.entries(node)) out[key] = visit(child)
    if (typeof node.fontSize === 'number') {
      const size = sizes.get(node.fontSize)
      if (size !== undefined) {
        out.fontSize = size
        if (typeof node.lineHeight === 'number') {
          out.lineHeight = Math.round((node.lineHeight * size) / node.fontSize)
        }
      }
    }
    if (typeof node.fontFamily === 'string') {
      const font = fontFor(node.fontFamily)
      if (font) {
        if (font.faces) {
          const weight = normalizeWeight(node.fontWeight)
          out.fontFamily = nearestFace(font.faces, weight) ?? font.family
          out.fontWeight = '400'
        } else {
          out.fontFamily = font.family
        }
      }
    }
    return out
  }
  return visit(value) as Widen<T>
}

function merge(base: unknown, patch: unknown): unknown {
  if (patch === undefined) return base
  if (!isObject(base) || !isObject(patch)) return patch
  const out: Dict = { ...base }
  for (const [key, value] of Object.entries(patch)) out[key] = merge(base[key], value)
  return out
}

function hasEntries(value: unknown): boolean {
  if (!isObject(value)) return value !== undefined
  return Object.values(value).some(hasEntries)
}

function fontHelper(fonts: Record<FontRole, ResolvedFont>): Theme['font'] {
  return (role, weight = '400') => {
    const font = fonts[role] ?? fonts.body
    if (font.faces) {
      return { fontFamily: nearestFace(font.faces, weight) ?? font.family, fontWeight: '400' }
    }
    return { fontFamily: font.family, fontWeight: weight }
  }
}

const defaultFonts: Record<FontRole, ResolvedFont> = {
  heading: { family: baseFontFamily.heading, faces: null },
  body: { family: baseFontFamily.body, faces: null },
  serif: { family: baseFontFamily.serif, faces: null },
  mono: { family: baseFontFamily.mono, faces: null },
}

/** The kit's own look: the token modules, untouched. */
export const defaultTheme: Theme = {
  name: 'default',
  colors: baseColors as ThemeColorTokens,
  fontFamily: baseFontFamily,
  typography: baseTypography as Theme['typography'],
  typographyVariants: baseTypographyVariants as Theme['typographyVariants'],
  fontScale: baseFontScale,
  fontSize: baseFontSize,
  lineHeight: baseLineHeight,
  radiusScale: baseRadiusScale,
  borderRadius: baseBorderRadius,
  radius: baseRadius,
  shadows: baseShadows as Theme['shadows'],
  boxShadows: baseBoxShadows as Theme['boxShadows'],
  themedBoxShadows: baseThemedBoxShadows as Theme['themedBoxShadows'],
  focusRing: baseFocusRing as Theme['focusRing'],
  font: fontHelper(defaultFonts),
}

export function createTheme(overrides: ThemeOverrides = {}): Theme {
  const colorOverrides = (overrides.colors ?? {}) as Dict
  const fontOverrides = overrides.fonts ?? {}
  const sizes = stepSubstitutions(baseFontScale, overrides.fontScale)
  const corners = stepSubstitutions(baseRadiusScale, overrides.radii)
  const unchanged =
    !hasEntries(colorOverrides) &&
    !hasEntries(fontOverrides) &&
    !hasEntries(overrides.typography) &&
    sizes.size === 0 &&
    corners.size === 0
  if (unchanged) {
    return overrides.name ? { ...defaultTheme, name: overrides.name } : defaultTheme
  }

  const swaps = colorSubstitutions(colorOverrides)

  const fonts: Record<FontRole, ResolvedFont> = {
    heading: resolveFont(fontOverrides.heading, baseFontFamily.heading),
    body: resolveFont(fontOverrides.body, baseFontFamily.body),
    serif: resolveFont(fontOverrides.serif, baseFontFamily.serif),
    mono: resolveFont(fontOverrides.mono, baseFontFamily.mono),
  }
  // Longest name first is not needed: families are matched whole, so
  // `Roboto Serif` is never mistaken for `Roboto`.
  const byDefaultFamily = new Map<string, ResolvedFont>()
  for (const role of ['mono', 'serif', 'heading', 'body'] as const) {
    if (fontOverrides[role] !== undefined) byDefaultFamily.set(baseFontFamily[role], fonts[role])
  }
  const fontFor = (family: string) => byDefaultFamily.get(family)

  // Ramps are merged step by step; every other group follows the ramps and
  // then takes whatever the caller named outright.
  const colors: Dict = {}
  for (const [key, value] of Object.entries(baseColors as Dict)) {
    const patch = colorOverrides[key]
    colors[key] = isRamp(value)
      ? merge(value, patch)
      : merge(rebrand<unknown>(value, swaps, fontFor), patch)
  }

  return {
    name: overrides.name ?? 'custom',
    colors: colors as ThemeColorTokens,
    fontFamily: {
      heading: fonts.heading.family,
      body: fonts.body.family,
      serif: fonts.serif.family,
      mono: fonts.mono.family,
      sans: fonts.body.family,
    },
    typography: merge(
      rebrand(baseTypography, swaps, fontFor, sizes),
      overrides.typography
    ) as Theme['typography'],
    typographyVariants: rebrand(baseTypographyVariants, swaps, fontFor, sizes),
    fontScale: restep(baseFontScale, sizes),
    fontSize: restep(baseFontSize, sizes),
    lineHeight: releaded(sizes),
    radiusScale: restep(baseRadiusScale, corners),
    borderRadius: restep(baseBorderRadius, corners),
    radius: restep(baseRadius, corners),
    shadows: rebrand(baseShadows, swaps, fontFor),
    boxShadows: rebrand(baseBoxShadows, swaps, fontFor),
    themedBoxShadows: rebrand(baseThemedBoxShadows, swaps, fontFor),
    focusRing: rebrand(baseFocusRing, swaps, fontFor),
    font: fontHelper(fonts),
  }
}
