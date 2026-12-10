/**
 * Chip under a brand: the builders take colours, typeface, type size and
 * corner from the theme they are handed, and the kit's own when handed none.
 */

import { describe, expect, it } from 'vitest'
import { StyleSheet } from 'react-native'
import { createTheme, defaultTheme } from '../../../theme/createTheme'
import { colors } from '../../../tokens/colors'

const brand = createTheme({
  colors: { primary: { 50: '#eef8f6', 300: '#6bbfb3', 500: '#07877a', 600: '#056f64', 700: '#04574f' } },
  fonts: { body: { 400: 'Barlow_400Regular', 600: 'Barlow_600SemiBold' } },
  fontScale: { step1: 12, step2: 13, step3: 16 },
  radii: { sm: 3, md: 8 },
})

import { getChipPalette, getChipSizeConfig, getChipStyles, getChipTextStyles } from '../Chip.styles'

const box = (tokens?: typeof brand) =>
  StyleSheet.flatten(getChipStyles('md', 'light', true, false, false, false, 'neutral', false, 1, tokens))
const text = (tokens?: typeof brand) =>
  StyleSheet.flatten(getChipTextStyles('md', 'light', true, false, 'neutral', tokens))

describe('Chip and a brand', () => {
  it('is unchanged without one', () => {
    expect(box()).toEqual(box(defaultTheme))
    expect(text()).toEqual(text(defaultTheme))
    expect(getChipPalette('light', true)).toEqual(getChipPalette('light', true, 'neutral', defaultTheme))
    expect(getChipSizeConfig('md')).toEqual(getChipSizeConfig('md', defaultTheme))
    expect(box().backgroundColor).toBe(colors.primary[50])
    expect(box().borderRadius).toBe(defaultTheme.borderRadius.xxs)
    expect(text()).toMatchObject({ fontFamily: defaultTheme.fontFamily.body, fontWeight: '500', fontSize: defaultTheme.fontSize.xs })
  })

  it('wears the brand ramp, face, size and corner', () => {
    expect(box(brand)).toMatchObject({ backgroundColor: '#eef8f6', borderColor: '#6bbfb3', borderRadius: brand.borderRadius.xxs })
    expect(brand.borderRadius.xxs).not.toBe(defaultTheme.borderRadius.xxs)
    expect(text(brand)).toMatchObject({ color: '#04574f', fontFamily: 'Barlow_400Regular', fontSize: 13 })
    expect(getChipSizeConfig('lg', brand).fontSize).toBe(16)
  })
})
