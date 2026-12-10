import { Platform } from 'react-native'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { fontWeight as fontWeightTokens } from '../../tokens/typography'
import { defaultTheme, type FontRole, type Theme } from '../../theme/createTheme'

/**
 * Resolve a Typography `color` prop to a concrete color value.
 *
 * Shared by Text, Heading, Paragraph, Label and Caption. Each of those used to
 * carry its own copy of this logic, and all five copies resolved against
 * `colors.text.light` regardless of the active theme — which is how every
 * unstyled Typography component came to render near-black in dark mode, and why
 * so many call sites pass an explicit `colors.text[theme]` override to work
 * around it. One implementation means that cannot drift back apart.
 *
 * Returns `undefined` for 'inherit' so no color is emitted at all and the value
 * genuinely inherits from an enclosing Text. That is the only way a Typography
 * component nested inside a colored parent — a filled Button's label, say — can
 * pick up that parent's contrast color. Returning a concrete default here, as
 * the old copies did, made 'inherit' a lie.
 *
 * `fallback` is the semantic name to use when no color is given: Caption reads
 * as muted (tertiary) by default, everything else as primary.
 */
export function resolveTypographyColor(
  color: string | undefined,
  theme: ResolvedThemeMode,
  fallback: 'primary' | 'secondary' | 'tertiary' = 'primary',
  /** From `useThemeContext().tokens`: the brand's colours. */
  tokens: Theme = defaultTheme,
): string | undefined {
  const { colors } = tokens
  if (color === 'inherit') return undefined
  if (!color) return colors.text[theme][fallback]
  if (color === 'primary') return colors.text[theme].primary
  if (color === 'secondary') return colors.text[theme].secondary
  if (color === 'tertiary') return colors.text[theme].tertiary
  if (color === 'disabled') return colors.text[theme].disabled
  // Status colours follow the theme too. They used to be fixed ramp steps
  // (error[500], success[500], warning[500]) in both themes: on the dark page
  // those sat at 2.9–3.8:1, and warning[500] was 2.92:1 even on white — an
  // amber that could not be read as text in either theme.
  if (color === 'error') return colors.fg[theme].error // error[500] / error[300]
  if (color === 'success') return colors.fg[theme].success // success[500] / success[300]
  if (color === 'warning') return colors.text[theme].attention // warning[700] / warning[400]
  if (color === 'info') return colors.fg[theme].info // info[500] / info[300]
  if (color === 'emphasis') return colors.text[theme].emphasis // teal: primary[600] / primary[300]
  if (color === 'attention') return colors.text[theme].attention // amber: warning[700] / warning[400]
  if (color === 'inverse') return colors.text[theme].quaternary
  return color // Custom color string
}

/**
 * Returns the correct font family name for a given weight and style.
 *
 * On web, CSS handles weight-based font selection using a single family name
 * combined with `fontWeight`. On native (iOS), custom fonts must be referenced
 * by their weight-specific registered name because `fontWeight` is ignored for
 * custom loaded fonts.
 *
 * Font registration in _layout.tsx:
 *   'Roboto'         → Roboto_400Regular
 *   'Roboto-Medium'  → Roboto_500Medium
 *   'Roboto-Bold'    → Roboto_700Bold
 *   'Roboto Serif'   → RobotoSerif_400Regular
 *
 * Note: Roboto has no 600-weight variant; semibold maps to 'Roboto-Medium' on native.
 */
export function getFontFamily(
  weight: 'regular' | 'medium' | 'semibold' | 'bold',
  serif?: boolean,
  /**
   * Headings resolve to the display serif on web. Native stays on Roboto until
   * the serif is proven legible on a real device — see `resolveDisplayFace`.
   */
  heading?: boolean,
  /** From `useThemeContext().tokens`: a brand's typefaces win over the kit's own. */
  tokens: Theme = defaultTheme,
): string {
  return getTypographyFont(weight, { serif, heading }, tokens).fontFamily
}

/** The kit's own faces, as the app registers them (see `getFontFamily`). */
function kitFontFamily(
  weight: 'regular' | 'medium' | 'semibold' | 'bold',
  serif?: boolean,
  heading?: boolean,
): string {
  if (Platform.OS === 'web') {
    // A heading that asks for serif gets the DISPLAY serif, not Roboto Serif —
    // otherwise the app carries two competing serifs with no rule about which
    // is which. Roboto Serif stays the body serif.
    //
    // CSS uses fontWeight to select the variant, so one family name covers all
    // weights. Emit a full stack rather than a bare name: the fallback has to
    // live in the stack, not in a second @font-face under the same family —
    // that would shadow the real font and never request it.
    // Both families are declared in apps/scaffald/global.css.
    if (heading) return "'Scaffald Display', 'Scaffald Display Fallback', Georgia, serif"
    return serif ? 'Roboto Serif' : 'Roboto'
  }

  if (serif) return 'Roboto Serif'

  // Native: use weight-specific registered font family.
  //
  // Headings deliberately do NOT take the display serif here. Cormorant
  // Garamond is a display face; at 11-14px on a phone in daylight it is worse
  // than Roboto, and the jobsite is the native app's whole context. Revisit
  // once we have looked at it on a device outdoors — the change is this branch
  // plus a font registration in apps/scaffald/utils/useAppFonts.ts.
  if (weight === 'bold') return 'Roboto-Bold'
  if (weight === 'medium' || weight === 'semibold') return 'Roboto-Medium'
  return 'Roboto'
}

/**
 * `fontFamily` and `fontWeight` for a Typography component.
 *
 * Without a brand this is the kit's own registration: `getFontFamily`'s family
 * and the weight token, exactly as before. A role the brand has given a font
 * (`createTheme({ fonts: { body, heading, serif, mono } })`) takes it from the
 * theme instead, through `tokens.font`, so a brand whose fonts are one face
 * per weight gets the right face with `fontWeight: '400'`.
 *
 * A heading follows the brand's `heading` font on every platform. Where the
 * brand names none, native headings stay on the body face, as the kit's do.
 */
export function getTypographyFont(
  weight: 'regular' | 'medium' | 'semibold' | 'bold',
  { serif, heading, mono }: { serif?: boolean; heading?: boolean; mono?: boolean } = {},
  tokens: Theme = defaultTheme,
): { fontFamily: string; fontWeight: '400' | '500' | '600' | '700' } {
  const fontWeight = fontWeightTokens[weight]
  // Mono is not loaded as a weight-specific custom font: the family as named.
  if (mono) return tokens.font('mono', fontWeight)

  const branded = (role: FontRole) => {
    const font = tokens.font(role, fontWeight)
    const own = font.fontFamily === defaultTheme.fontFamily[role] && font.fontWeight === fontWeight
    return own ? null : font
  }

  if (heading) {
    const font = branded('heading')
    if (font) return font
    if (Platform.OS === 'web') return { fontFamily: kitFontFamily(weight, serif, true), fontWeight }
  }
  const font = branded(serif ? 'serif' : 'body')
  if (font) return font
  return { fontFamily: kitFontFamily(weight, serif), fontWeight }
}
