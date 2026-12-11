/**
 * PageControl under a brand: the pill's ground, rule and corner follow the
 * theme the builder is handed, and the kit's own when handed none.
 */

import { describe, expect, it } from 'vitest'
import { createTheme, defaultTheme } from '../../../theme/createTheme'

const brand = createTheme({
  colors: { primary: { 50: '#eef8f6', 300: '#6bbfb3', 500: '#07877a', 600: '#056f64', 700: '#04574f' } },
  fonts: { body: { 400: 'Barlow_400Regular', 600: 'Barlow_600SemiBold' } },
  fontScale: { step1: 12, step2: 13, step3: 16 },
  radii: { sm: 3, md: 8 },
})

import { getPageControlStyles } from '../PageControl.styles'

const tinted = createTheme({ colors: { bg: { light: { subtle: '#f6f4ef' } } }, radii: { md: 8 } })

describe('PageControl and a brand', () => {
  it('is unchanged without one', () => {
    expect(getPageControlStyles('light')).toEqual(getPageControlStyles('light', defaultTheme))
    expect(getPageControlStyles('dark')).toEqual(getPageControlStyles('dark', defaultTheme))
    expect(getPageControlStyles('light').pillContainer.borderRadius).toBe(defaultTheme.borderRadius.xs)
  })

  it('takes the pill ground and corner from the brand', () => {
    expect(getPageControlStyles('light', tinted).pillContainer).toMatchObject({ backgroundColor: '#f6f4ef', borderRadius: 8 })
    expect(getPageControlStyles('light', brand).pillContainer.borderRadius).toBe(8)
  })
})
