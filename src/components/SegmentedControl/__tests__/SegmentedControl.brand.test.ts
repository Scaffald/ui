/**
 * SegmentedControl under a brand: accent, typeface, label size and corner
 * follow the theme the builder is handed, and the kit's own when handed none.
 */

import { describe, expect, it } from 'vitest'
import { createTheme, defaultTheme } from '../../../theme/createTheme'

const brand = createTheme({
  colors: { primary: { 50: '#eef8f6', 300: '#6bbfb3', 500: '#07877a', 600: '#056f64', 700: '#04574f' } },
  fonts: { body: { 400: 'Barlow_400Regular', 600: 'Barlow_600SemiBold' } },
  fontScale: { step1: 12, step2: 13, step3: 16 },
  radii: { sm: 3, md: 8 },
})

import { getSegmentedControlStyles } from '../SegmentedControl.styles'

describe('SegmentedControl and a brand', () => {
  it('is unchanged without one', () => {
    expect(getSegmentedControlStyles('light')).toEqual(getSegmentedControlStyles('light', false, defaultTheme))
    expect(getSegmentedControlStyles('dark', true)).toEqual(getSegmentedControlStyles('dark', true, defaultTheme))
    const base = getSegmentedControlStyles('light')
    expect(base.label).toMatchObject({ fontFamily: defaultTheme.fontFamily.body, fontWeight: '500', fontSize: defaultTheme.fontSize.sm })
    expect(base.selectedLabel).toMatchObject({ fontWeight: '600', color: defaultTheme.colors.text.light.emphasis })
    expect(base.container.borderRadius).toBe(defaultTheme.borderRadius.xs)
  })

  it('draws the selected segment in the brand accent, face and size', () => {
    const next = getSegmentedControlStyles('light', false, brand)
    expect(next.ring.borderColor).toBe(brand.colors.text.light.emphasis)
    expect(brand.colors.text.light.emphasis).not.toBe(defaultTheme.colors.text.light.emphasis)
    expect(next.selectedLabel).toMatchObject({
      color: brand.colors.text.light.emphasis,
      fontFamily: 'Barlow_600SemiBold',
      fontSize: 13,
      lineHeight: brand.lineHeight.sm,
    })
    expect(next.label.fontFamily).toBe('Barlow_400Regular')
    expect(next.container.borderRadius).toBe(8)
  })
})
