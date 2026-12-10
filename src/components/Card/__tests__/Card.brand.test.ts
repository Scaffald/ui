/**
 * Card under a brand: the style builders and the shared surface helpers take
 * their colours, corners and shadows from the theme they are handed, and from
 * the kit's own when they are handed none.
 */

import { describe, expect, it } from 'vitest'
import { getCardFooterStyles, getCardRadius, getCardStyles } from '../Card.styles'
import {
  getFocusRingStyle,
  getLevelBoxShadow,
  getScrimColor,
  getSurfaceDivider,
  getSurfaceFill,
  getSurfaceHairline,
  getSurfaceHoverFill,
  getSurfacePressedFill,
  getSurfaceStyle,
} from '../surface'
import { createTheme, defaultTheme, type Theme } from '../../../theme/createTheme'
import { colors } from '../../../tokens/colors'

const brand = createTheme({
  colors: {
    primary: { 300: '#6bbfb3', 400: '#39a497', 500: '#07877a', 600: '#056f64', 700: '#04574f', 800: '#033f39' },
    bg: { light: { default: '#fffdf8', subtle: '#f6f4ef', muted: '#ece8df' }, dark: { muted: '#2b2a27' } },
    border: { light: { default: '#d9d4c7', subtle: '#e8e4da', emphasis: '#8a8577' } },
  },
  radii: { md: 6, lg: 12 },
})

const card = (variant: Parameters<typeof getCardStyles>[0], tokens?: Theme, hovered = false) =>
  getCardStyles(variant, 'md', 'md', 'md', false, false, 'light', undefined, { hovered }, tokens)

describe('Card and a brand', () => {
  it('is unchanged without one', () => {
    for (const variant of ['outlined', 'elevated', 'filled', 'glass'] as const) {
      expect(card(variant)).toEqual(card(variant, defaultTheme))
    }
    expect(card('outlined').container.backgroundColor).toBe(colors.bg.light.default)
    expect(card('outlined').container.borderRadius).toBe(defaultTheme.borderRadius.l)
    expect(getCardFooterStyles('right', 'light')).toEqual(getCardFooterStyles('right', 'light', defaultTheme))
    expect(getSurfaceStyle('dark', 'overlay')).toEqual(getSurfaceStyle('dark', 'overlay', defaultTheme))
    expect(getLevelBoxShadow('modal')).toBe(getLevelBoxShadow('modal', defaultTheme))
  })

  it('fills, edges and rounds with the brand', () => {
    const outlined = card('outlined', brand)
    expect(outlined.container.backgroundColor).toBe('#fffdf8')
    expect(outlined.container.borderColor).toBe('#d9d4c7')
    expect(outlined.container.borderRadius).toBe(12)
    expect(card('filled', brand).container.backgroundColor).toBe('#f6f4ef')
    expect(card('elevated', brand).container.borderColor).toBe('#e8e4da')
    expect(card('outlined', brand, true).container.borderColor).toBe('#8a8577')
  })

  it('takes its corner steps from the theme', () => {
    expect(getCardRadius('sm')).toBe(defaultTheme.borderRadius.m)
    expect(getCardRadius('sm', brand)).toBe(6)
    expect(getCardRadius('xl', brand)).toBe(12)
  })

  it('rules the footer with the brand divider', () => {
    expect(getCardFooterStyles('right', 'light', brand).footer.borderTopColor).toBe('#e8e4da')
  })

  it('shares the brand with every surface built on the same helpers', () => {
    expect(getSurfaceFill('light', brand)).toBe('#fffdf8')
    expect(getSurfaceFill('dark', brand)).toBe('#2b2a27')
    expect(getSurfaceHairline('light', brand)).toBe('#d9d4c7')
    expect(getSurfaceDivider('light', brand)).toBe('#e8e4da')
    expect(getSurfaceHoverFill('light', brand)).toBe('#f6f4ef')
    expect(getSurfacePressedFill('light', brand)).toBe('#ece8df')
    expect(getScrimColor('light', brand)).toBe(brand.colors.bg.light.overlay)
    const surface = getSurfaceStyle('light', 'overlay', brand)
    expect(surface.backgroundColor).toBe('#fffdf8')
    expect(surface.borderRadius).toBe(12)
    expect(getSurfaceFill('light')).toBe(colors.bg.light.default)
    // The ring is drawn on web only; where it is drawn, it is the brand's.
    const ring = JSON.stringify(getFocusRingStyle('light', true, 'none', brand))
    expect(ring === '{}' || ring.includes(brand.colors.border.light.focus)).toBe(true)
    expect(brand.colors.border.light.focus).not.toBe(colors.border.light.focus)
  })
})
