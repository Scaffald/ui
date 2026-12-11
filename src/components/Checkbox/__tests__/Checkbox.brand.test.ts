/**
 * Checkbox under a brand: the box corner and the (deprecated) colour config
 * follow the theme they are handed, and the kit's own when handed none.
 */

import { describe, expect, it } from 'vitest'
import { createTheme, defaultTheme } from '../../../theme/createTheme'
import { colors } from '../../../tokens/colors'

const brand = createTheme({
  colors: { primary: { 50: '#eef8f6', 300: '#6bbfb3', 500: '#07877a', 600: '#056f64', 700: '#04574f' } },
  fonts: { body: { 400: 'Barlow_400Regular', 600: 'Barlow_600SemiBold' } },
  fontScale: { step1: 12, step2: 13, step3: 16 },
  radii: { sm: 3, md: 8 },
})

import { getCheckboxColorConfig, getCheckboxSizeConfig } from '../Checkbox.styles'
import { getSelectionLabelLineHeight } from '../SelectionLabel'

describe('Checkbox and a brand', () => {
  it('is unchanged without one', () => {
    expect(getCheckboxSizeConfig('md')).toEqual(getCheckboxSizeConfig('md', defaultTheme))
    expect(getCheckboxSizeConfig('md')).toEqual({ size: 20, iconSize: 14, borderRadius: defaultTheme.borderRadius.xs })
    expect(getCheckboxColorConfig(false, true, 'primary', false, 'light')).toEqual(
      getCheckboxColorConfig(false, true, 'primary', false, 'light', defaultTheme)
    )
    expect(getCheckboxColorConfig(false, true, 'primary', false, 'light').background).toBe(colors.primary[600])
    expect(getSelectionLabelLineHeight('md')).toBe(defaultTheme.lineHeight.md)
  })

  it('takes its corner, fill and label rhythm from the brand', () => {
    expect(getCheckboxSizeConfig('sm', brand).borderRadius).toBe(3)
    // Capped at a quarter of the box: 8 of 20 would look like a radio button.
    expect(getCheckboxSizeConfig('md', brand).borderRadius).toBe(5)
    expect(getCheckboxColorConfig(false, true, 'primary', false, 'light', brand).background).toBe('#056f64')
    expect(getSelectionLabelLineHeight('md', brand)).toBe(brand.lineHeight.md)
    expect(brand.lineHeight.md).not.toBe(defaultTheme.lineHeight.md)
  })
})
