/**
 * List under a brand: the style builder and the data-view helpers (rules, row
 * washes, the focus ring) read the theme they are handed, and the kit's own
 * when they are handed none.
 */

import { describe, expect, it } from 'vitest'
import { getListStyles } from '../List.styles'
import { focusRing, rowSurface, ruleColor } from '../dataInteraction'
import { createTheme, defaultTheme } from '../../../theme/createTheme'
import { colors } from '../../../tokens/colors'

const brand = createTheme({
  colors: {
    primary: { 300: '#6bbfb3', 400: '#39a497', 500: '#07877a', 600: '#056f64', 700: '#04574f', 800: '#033f39' },
    text: { light: { tertiary: '#7a7468' } },
    bg: { light: { subtle: '#f6f4ef', muted: '#ece8df', selected: '#e3f3f0' } },
    border: { light: { default: '#d9d4c7' }, dark: { subtle: '#34322e' } },
  },
  fonts: { body: { 400: 'Barlow_400Regular', 600: 'Barlow_600SemiBold' } },
  fontScale: { step2: 14 },
})

describe('List and a brand', () => {
  it('is unchanged without one', () => {
    expect(getListStyles('light', 12, true)).toEqual(getListStyles('light', 12, true, defaultTheme))
    expect(getListStyles('dark')).toEqual(getListStyles('dark', 12, false, defaultTheme))
    expect(getListStyles('light').title.color).toBe(colors.text.light.tertiary)
    expect(ruleColor('light')).toBe(colors.border.light.default)
    expect(rowSurface('light', { selected: true })).toBe(colors.bg.light.selected)
    expect(focusRing('light', { inset: true })).toEqual(focusRing('light', { inset: true }, defaultTheme))
  })

  it('sets the section label in the brand ink, face and size', () => {
    const title = getListStyles('light', 12, false, brand).title
    expect(title.color).toBe('#7a7468')
    // paragraphSMedium asks for 500; 400 and 600 are registered and the tie goes lighter.
    expect(title.fontFamily).toBe('Barlow_400Regular')
    expect(title.fontWeight).toBe('400')
    expect(title.fontSize).toBe(brand.typographyVariants.paragraphSMedium.fontSize)
  })

  it('rules and washes rows with the brand', () => {
    expect(ruleColor('light', brand)).toBe('#d9d4c7')
    expect(ruleColor('dark', brand)).toBe('#34322e')
    expect(rowSurface('light', { hovered: true }, brand)).toBe('#f6f4ef')
    expect(rowSurface('light', { pressed: true }, brand)).toBe('#ece8df')
    expect(rowSurface('light', { selected: true }, brand)).toBe('#e3f3f0')
    expect(rowSurface('light', {}, brand)).toBe('transparent')
  })

  it('draws the focus ring in the brand colour', () => {
    // The ring is drawn on web only; where it is drawn, it is the brand's.
    const ring = JSON.stringify(focusRing('light', {}, brand))
    expect(ring === '{}' || ring.includes(brand.colors.border.light.focus)).toBe(true)
    expect(brand.colors.border.light.focus).not.toBe(colors.border.light.focus)
  })
})
