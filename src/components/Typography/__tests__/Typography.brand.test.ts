/**
 * Typography follows a brand: its colours, faces and sizes come from the theme.
 */

import { describe, expect, it } from 'vitest'
import { createTheme, defaultTheme } from '../../../theme/createTheme'
import { colors } from '../../../tokens/colors'
import { getFontFamily, getTypographyFont, resolveTypographyColor } from '../Typography.styles'

const brand = createTheme({
  colors: { primary: { 600: '#b4530a', 300: '#f4b27a' }, gray: { 900: '#101820' } },
  fonts: {
    body: { 400: 'Inter_400Regular', 600: 'Inter_600SemiBold', 700: 'Inter_700Bold' },
    heading: 'Fraunces',
    mono: 'JetBrains Mono',
  },
})

const weights = ['regular', 'medium', 'semibold', 'bold'] as const
const colorNames = [
  undefined, 'primary', 'secondary', 'tertiary', 'disabled', 'error', 'success', 'warning',
  'info', 'emphasis', 'attention', 'inverse', 'inherit', '#123456',
]

describe('Typography without a brand', () => {
  it('resolves every colour as it did', () => {
    for (const theme of ['light', 'dark'] as const) {
      for (const name of colorNames) {
        expect(resolveTypographyColor(name, theme, 'primary', defaultTheme)).toBe(
          resolveTypographyColor(name, theme)
        )
      }
      expect(resolveTypographyColor('emphasis', theme)).toBe(colors.text[theme].emphasis)
      expect(resolveTypographyColor(undefined, theme, 'tertiary')).toBe(colors.text[theme].tertiary)
    }
  })

  it('keeps the kit\'s own faces and weights', () => {
    for (const weight of weights) {
      for (const serif of [false, true]) {
        for (const heading of [false, true]) {
          expect(getFontFamily(weight, serif, heading, defaultTheme)).toBe(getFontFamily(weight, serif, heading))
          expect(getTypographyFont(weight, { serif, heading })).toEqual(
            getTypographyFont(weight, { serif, heading }, defaultTheme)
          )
        }
      }
    }
    // The test platform is web: one family per role, the weight asked for.
    expect(getTypographyFont('semibold')).toEqual({ fontFamily: 'Roboto', fontWeight: '600' })
    expect(getTypographyFont('regular', { serif: true })).toEqual({ fontFamily: 'Roboto Serif', fontWeight: '400' })
    expect(getTypographyFont('bold', { heading: true })).toEqual({
      fontFamily: "'Scaffald Display', 'Scaffald Display Fallback', Georgia, serif",
      fontWeight: '700',
    })
    expect(getTypographyFont('medium', { mono: true })).toEqual({ fontFamily: 'Roboto Mono', fontWeight: '500' })
  })
})

describe('Typography with a brand', () => {
  it('takes its colours from the brand', () => {
    expect(resolveTypographyColor('emphasis', 'light', 'primary', brand)).toBe('#b4530a')
    expect(resolveTypographyColor('emphasis', 'dark', 'primary', brand)).toBe('#f4b27a')
    expect(resolveTypographyColor(undefined, 'light', 'primary', brand)).toBe(brand.colors.text.light.primary)
    expect(resolveTypographyColor('inherit', 'light', 'primary', brand)).toBeUndefined()
  })

  it('takes its faces from the brand, one face per weight where the brand has them', () => {
    expect(getTypographyFont('regular', undefined, brand)).toEqual({ fontFamily: 'Inter_400Regular', fontWeight: '400' })
    expect(getTypographyFont('bold', undefined, brand)).toEqual({ fontFamily: 'Inter_700Bold', fontWeight: '400' })
    expect(getTypographyFont('semibold', { heading: true }, brand)).toEqual({ fontFamily: 'Fraunces', fontWeight: '600' })
    expect(getTypographyFont('regular', { mono: true }, brand)).toEqual({ fontFamily: 'JetBrains Mono', fontWeight: '400' })
    // A role the brand left alone stays the kit's.
    expect(getTypographyFont('regular', { serif: true }, brand)).toEqual({ fontFamily: 'Roboto Serif', fontWeight: '400' })
    expect(getFontFamily('bold', false, false, brand)).toBe('Inter_700Bold')
  })
})
