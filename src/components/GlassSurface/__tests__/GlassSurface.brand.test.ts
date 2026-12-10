/**
 * GlassSurface follows a brand: what a brand can change comes from the theme, and
 * without one every value is the kit's own.
 */

import { describe, expect, it } from 'vitest'
import { createTheme, defaultTheme } from '../../../theme/createTheme'
import { getGlassSurfaceStyles } from '../GlassSurface.styles'

const brand = createTheme({
  colors: {
    primary: { 50: '#fff1e6', 300: '#f4b27a', 500: '#c96a14', 600: '#b4530a' },
    gray: { 200: '#111111', 500: '#222222' },
    bg: { light: { default: '#fffaf5' } },
    accents: { light: { blue: '#b4530a' } },
  },
  fonts: { body: 'Inter' },
  fontScale: { step2: 13, step3: 15 },
  radii: { sm: 3, md: 7, lg: 13 },
})

const radii = ['sm', 'md', 'lg', 'xl', '2xl', '3xl'] as const

describe('GlassSurface styles', () => {
  it('are the same without tokens as with the default theme', () => {
    for (const theme of ['light', 'dark'] as const) {
      for (const radius of radii) {
        for (const variant of ['standard', 'control-center'] as const) {
          expect(getGlassSurfaceStyles('regular', variant, 'md', radius, true, true, true, theme)).toEqual(
            getGlassSurfaceStyles('regular', variant, 'md', radius, true, true, true, theme, defaultTheme)
          )
        }
      }
    }
  })

  it('keep the kit\'s corners', () => {
    const corner = (radius: (typeof radii)[number]) =>
      getGlassSurfaceStyles('regular', 'standard', 'md', radius, false, false, false, 'light').outer.borderRadius
    expect(radii.map(corner)).toEqual([7, 7, 7, 20, 7, 32])
  })

  it('round to a brand\'s corner scale', () => {
    const styles = getGlassSurfaceStyles('regular', 'standard', 'md', 'sm', false, false, false, 'light', brand)
    expect(styles.outer.borderRadius).toBe(13)
  })
})
