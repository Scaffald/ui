/**
 * Button under a brand: the style builder takes its colours and typeface from
 * the theme it is handed, and from the kit's own when it is handed none.
 * Asserts the builder directly, as Typography.theme.test does: under
 * react-native-web the styles land in CSS classes jsdom cannot read back.
 */

import { describe, expect, it } from 'vitest'
import { getButtonStyles } from '../../components/Button/Button.styles'
import { accentFill, focusRingStyle, selectionColors } from '../../components/Button/interaction'
import { createTheme, defaultTheme } from '../../theme/createTheme'
import { colors } from '../../tokens/colors'

const brand = createTheme({
  colors: { primary: { 300: '#6bbfb3', 400: '#39a497', 500: '#07877a', 600: '#056f64', 700: '#04574f', 800: '#033f39' } },
  fonts: { body: { 400: 'Barlow_400Regular', 600: 'Barlow_600SemiBold' } },
})

const styles = (theme: 'light' | 'dark', tokens?: typeof brand) =>
  getButtonStyles('primary', 'filled', 'md', false, false, theme, false, 1, tokens)

describe('Button and a brand', () => {
  it('is unchanged without one', () => {
    expect(styles('light')).toEqual(styles('light', defaultTheme))
    expect(styles('light').container.backgroundColor).toBe(colors.primary[600])
    expect(styles('dark').container.backgroundColor).toBe(colors.primary[500])
  })

  it('fills with the brand ramp, inverted for dark the same way', () => {
    expect(styles('light', brand).container.backgroundColor).toBe('#056f64')
    expect(styles('light', brand).hover.backgroundColor).toBe('#04574f')
    expect(styles('dark', brand).container.backgroundColor).toBe('#07877a')
  })

  it('takes a dark accent a brand sets outright, on every control that wears it', () => {
    const inverted = createTheme({
      colors: {
        primary: brand.colors.primary,
        accentFill: { dark: { fill: '#b3e3dd', hover: '#d4efeb', pressed: '#80d0c8', on: '#053d37' } },
      },
    })
    const dark = getButtonStyles('primary', 'filled', 'md', false, false, 'dark', false, 1, inverted)
    expect(dark.container.backgroundColor).toBe('#b3e3dd')
    expect(dark.hover.backgroundColor).toBe('#d4efeb')
    expect(dark.text.color).toBe('#053d37')
    expect(selectionColors('dark', { on: true }, inverted)).toMatchObject({ fill: '#b3e3dd', ink: '#053d37' })
    // Light mode still follows the ramp.
    expect(accentFill('light', inverted).fill).toBe('#056f64')
  })

  it('draws outline and ghost ink from the brand', () => {
    const outline = getButtonStyles('primary', 'outline', 'md', false, false, 'light', false, 1, brand)
    expect(outline.container.borderColor).toBe('#056f64')
    expect(outline.text.color).toBe('#056f64')
  })

  it('sets the label in the brand face nearest the weight it wants', () => {
    // The label asks for 500; 400 and 600 are registered and the tie goes lighter.
    expect(styles('light', brand).text).toMatchObject({ fontFamily: 'Barlow_400Regular', fontWeight: '400' })
    expect(styles('light').text).toMatchObject({ fontFamily: defaultTheme.fontFamily.body, fontWeight: '500' })
  })

  it('shares the brand with the controls built on the same helpers', () => {
    expect(accentFill('light', brand).fill).toBe('#056f64')
    expect(accentFill('light').fill).toBe(colors.primary[600])
    expect(selectionColors('light', { on: true }, brand).fill).toBe('#056f64')
    // The ring is drawn on web only; where it is drawn, it is the brand's.
    const ring = JSON.stringify(focusRingStyle('light', undefined, brand))
    expect(ring === '{}' || ring.includes(brand.colors.border.light.focus)).toBe(true)
    // Whichever step of primary the kit's focus border is, the brand's is the
    // same step of its own ramp. Looked up, not written down: the kit retunes
    // that step from time to time, and the theme follows it by itself.
    const step = (Object.keys(colors.primary) as unknown as (keyof typeof colors.primary)[]).find(
      (key) => colors.primary[key] === colors.border.light.focus
    )
    expect(step).toBeDefined()
    expect(brand.colors.border.light.focus).toBe(brand.colors.primary[step as keyof typeof colors.primary])
    expect(brand.colors.border.light.focus).not.toBe(colors.border.light.focus)
  })

  it('takes its label size and corners from the theme', () => {
    const roomy = createTheme({ fontScale: { step3: 17 }, radii: { md: 8 } })
    const base = styles('light')
    const next = styles('light', roomy)
    expect(base.text.fontSize).toBe(defaultTheme.fontSize.md)
    expect(next.text.fontSize).toBe(17)
    expect(next.text.lineHeight).toBe(roomy.lineHeight.md)
    expect(next.container.borderRadius).toBe(8)
    expect(base.container.borderRadius).toBe(defaultTheme.borderRadius.xs)
  })
})
