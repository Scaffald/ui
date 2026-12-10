/**
 * ToolbarButton under a brand: tint, filled pill, label size and corner
 * follow the theme the builder is handed, and the kit's own when handed none.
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

import { getToolbarButtonStyles } from '../ToolbarButton.styles'

describe('ToolbarButton and a brand', () => {
  it('is unchanged without one', () => {
    expect(getToolbarButtonStyles('light')).toEqual(getToolbarButtonStyles('light', defaultTheme))
    expect(getToolbarButtonStyles('dark')).toEqual(getToolbarButtonStyles('dark', defaultTheme))
    expect(getToolbarButtonStyles('light').filledButton.backgroundColor).toBe(colors.primary[600])
  })

  it('fills, tints, sizes and rounds from the brand', () => {
    const next = getToolbarButtonStyles('light', brand)
    expect(next.filledButton).toMatchObject({ backgroundColor: '#056f64', borderRadius: 8 })
    expect(next.filledHoverBg).toBe('#04574f')
    expect(next.tintColor).toBe(brand.colors.text.light.emphasis)
    expect(next.textLabel.fontSize).toBe(16)
    expect(getToolbarButtonStyles('dark', brand).filledButton.backgroundColor).toBe('#07877a')
  })
})
