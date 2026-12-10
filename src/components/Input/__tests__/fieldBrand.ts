/**
 * A brand for the form-field tests: every step of the primary, error, success
 * and gray ramps moved, a per-weight body face, a larger type step and rounder
 * corners. Not a real palette; each value only has to differ from the kit's.
 */

import { createTheme } from '../../../theme/createTheme'
import { colors } from '../../../tokens/colors'

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900] as const

/** A ramp whose every step differs from the kit's: `#a0NN00`-style hexes. */
function ramp(prefix: string, base: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {}
  STEPS.forEach((step, index) => {
    if (base[step] !== undefined) out[step] = `#${prefix}${(index + 1).toString(16).padStart(2, '0')}`
  })
  return out
}

export const brand = createTheme({
  name: 'field-test',
  colors: {
    primary: ramp('0a70', colors.primary),
    error: ramp('b010', colors.error),
    success: ramp('10a0', colors.success),
    gray: ramp('5050', colors.gray),
  },
  fonts: { body: { 400: 'Brand_400Regular', 500: 'Brand_500Medium', 600: 'Brand_600SemiBold' } },
  fontScale: { step2: 14, step3: 17 },
  radii: { md: 9, lg: 13 },
})
