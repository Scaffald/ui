import { describe, expect, it } from 'vitest'
import { createTheme, defaultTheme } from '../createTheme'
import { colors } from '../../tokens/colors'
import { focusRing } from '../../tokens/shadows'
import { borderRadius, radiusScale } from '../../tokens/borders'
import { fontScale, fontSize, lineHeight, typography } from '../../tokens/typography'

const brandPrimary = {
  50: '#e6f4f2',
  100: '#c0e3de',
  200: '#96d1c9',
  300: '#6bbfb3',
  400: '#39a497',
  500: '#07877a',
  600: '#056f64',
  700: '#04574f',
  800: '#033f39',
  900: '#022823',
}

describe('createTheme', () => {
  it('returns the kit itself when there is nothing to change', () => {
    expect(createTheme()).toBe(defaultTheme)
    expect(createTheme({ colors: {}, fonts: {} })).toBe(defaultTheme)
    expect(defaultTheme.colors).toBe(colors)
    expect(defaultTheme.typography).toBe(typography)
    expect(defaultTheme.focusRing).toBe(focusRing)
  })

  it('never mutates the token modules', () => {
    const before = JSON.stringify({ colors, typography, focusRing })
    createTheme({ colors: { primary: brandPrimary }, fonts: { body: 'Inter' } })
    expect(JSON.stringify({ colors, typography, focusRing })).toBe(before)
  })

  describe('colours', () => {
    const theme = createTheme({ colors: { primary: brandPrimary } })

    it('replaces the ramp', () => {
      expect(theme.colors.primary[500]).toBe('#07877a')
      expect(theme.colors.gray).toEqual(colors.gray)
    })

    it('carries the ramp into the semantic tokens that were written as its steps', () => {
      // text.light.emphasis is primary[600]; dark inverts to primary[300].
      expect(colors.text.light.emphasis).toBe(colors.primary[600])
      expect(theme.colors.text.light.emphasis).toBe(brandPrimary[600])
      expect(theme.colors.text.dark.emphasis).toBe(brandPrimary[300])
      expect(theme.colors.fg.light.active).toBe(brandPrimary[600])
      expect(theme.colors.icon.dark.selected).toBe(brandPrimary[300])
      // The light-mode aliases follow too.
      expect(theme.colors.text.emphasis).toBe(brandPrimary[600])
    })

    it('leaves tokens on other ramps, and on no ramp, alone', () => {
      expect(theme.colors.text.light.primary).toBe(colors.text.light.primary)
      expect(theme.colors.fg.light.error).toBe(colors.fg.light.error)
      expect(theme.colors.bg.light.default).toBe('#ffffff')
      expect(theme.colors.bg.light.glass).toBe(colors.bg.light.glass)
    })

    it('recolours a ramp step inside a longer value', () => {
      expect(focusRing.light.boxShadow).toContain(colors.primary[600])
      expect(theme.focusRing.light.color).toBe(brandPrimary[600])
      expect(theme.focusRing.light.boxShadow).toBe(`0 0 0 2px #ffffff, 0 0 0 4px ${brandPrimary[600]}`)
      expect(theme.focusRing.dark.outline).toBe(`2px solid ${brandPrimary[300]}`)
      // boxShadows.focusBase is primary[400] written as rgba().
      expect(theme.boxShadows.focusBase).toBe('0 0 0 2px rgba(57, 164, 151, 1)')
      expect(theme.shadows.focusBase.shadowColor).toBe(brandPrimary[400])
    })

    it('merges a partial ramp step by step', () => {
      const partial = createTheme({ colors: { primary: { 600: '#123456' } } })
      expect(partial.colors.primary[600]).toBe('#123456')
      expect(partial.colors.primary[500]).toBe(colors.primary[500])
      expect(partial.colors.text.light.emphasis).toBe('#123456')
      expect(partial.colors.text.dark.emphasis).toBe(colors.text.dark.emphasis)
    })

    it('a semantic token named outright wins over the ramp', () => {
      const named = createTheme({
        colors: { primary: brandPrimary, text: { light: { emphasis: '#000001' } }, bg: { light: { subtle: '#f6f4ef' } } },
      })
      expect(named.colors.text.light.emphasis).toBe('#000001')
      expect(named.colors.text.dark.emphasis).toBe(brandPrimary[300])
      expect(named.colors.bg.light.subtle).toBe('#f6f4ef')
      expect(named.colors.bg.light.muted).toBe(colors.bg.light.muted)
    })

    it('a colour shared by two ramps belongs to the first', () => {
      // Changing a palette ramp must not move a token written as a kit ramp.
      const theme = createTheme({ colors: { teal: { 500: '#ff0000' }, stone: { 500: '#00ff00' } } })
      expect(theme.colors.text.light.emphasis).toBe(colors.text.light.emphasis)
      expect(theme.colors.text.light.tertiary).toBe(colors.text.light.tertiary)
    })
  })

  describe('the link between semantic tokens and ramps', () => {
    it('is unambiguous: no semantic value sits on two of the kit ramps', () => {
      const kitRamps = ['primary', 'neutral', 'gray', 'info', 'success', 'warning', 'error'] as const
      const owners = new Map<string, string[]>()
      for (const ramp of kitRamps) {
        for (const hex of Object.values(colors[ramp])) {
          owners.set(hex, [...(owners.get(hex) ?? []), ramp])
        }
      }
      const shared = [...owners].filter(([, ramps]) => ramps.length > 1)
      expect(shared).toEqual([])
    })
  })

  describe('fonts', () => {
    it('swaps a family that carries its own weights and keeps the weight', () => {
      const theme = createTheme({ fonts: { body: 'Inter', heading: 'Fraunces' } })
      expect(theme.fontFamily.body).toBe('Inter')
      expect(theme.fontFamily.sans).toBe('Inter')
      expect(theme.fontFamily.heading).toBe('Fraunces')
      expect(theme.fontFamily.mono).toBe(defaultTheme.fontFamily.mono)
      expect(theme.typography.bodyMedium.fontFamily).toBe('Inter')
      expect(theme.typography.bodyMedium.fontWeight).toBe(typography.bodyMedium.fontWeight)
      expect(theme.typography.h1.fontFamily).toBe('Fraunces')
      expect(theme.typography.body.fontSize).toBe(typography.body.fontSize)
      expect(theme.font('body', '600')).toEqual({ fontFamily: 'Inter', fontWeight: '600' })
    })

    it('picks one registered face per weight and stops asking for a weight', () => {
      const theme = createTheme({
        fonts: { body: { 400: 'Barlow_400Regular', 600: 'Barlow_600SemiBold', 700: 'Barlow_700Bold' } },
      })
      expect(theme.fontFamily.body).toBe('Barlow_400Regular')
      expect(theme.typography.body).toMatchObject({ fontFamily: 'Barlow_400Regular', fontWeight: '400' })
      expect(theme.typography.bodyBold).toMatchObject({ fontFamily: 'Barlow_600SemiBold', fontWeight: '400' })
      expect(theme.font('body', '700')).toEqual({ fontFamily: 'Barlow_700Bold', fontWeight: '400' })
      // 500 is not registered: the nearest face stands in. A tie goes to the lighter one.
      expect(theme.font('body', '500')).toEqual({ fontFamily: 'Barlow_400Regular', fontWeight: '400' })
      expect(theme.typography.bodyMedium.fontFamily).toBe('Barlow_400Regular')
    })

    it('does not mistake one default family for another', () => {
      const theme = createTheme({ fonts: { body: 'Inter' } })
      expect(theme.typographyVariants.h1Serif.fontFamily).toBe(defaultTheme.fontFamily.serif)
      expect(theme.typography.h1.fontFamily).toBe(defaultTheme.fontFamily.heading)
    })
  })

  describe('sizes', () => {
    it('moves what is set on a type step, and keeps its leading', () => {
      const theme = createTheme({ fontScale: { step3: 17 } })
      // 14 is step3; the body styles and the named size follow.
      expect(fontScale.step3).toBe(14)
      expect(theme.fontScale.step3).toBe(17)
      expect(theme.fontSize.md).toBe(17)
      expect(theme.typography.body.fontSize).toBe(17)
      const ratio = typography.body.lineHeight / typography.body.fontSize
      expect(theme.typography.body.lineHeight).toBe(Math.round(17 * ratio))
      expect(theme.lineHeight.md).toBe(Math.round((lineHeight.md * 17) / 14))
      // A style on another step is untouched.
      expect(theme.typography.h1).toEqual(typography.h1)
      expect(theme.fontSize.xxs).toBe(fontSize.xxs)
    })

    it('does not chain: a step moved onto another step\'s old value stays put', () => {
      const theme = createTheme({ fontScale: { step2: 14, step3: 17 } })
      expect(theme.fontSize.xs).toBe(14)
      expect(theme.fontSize.md).toBe(17)
    })

    it('moves the named radii with the corner steps, and leaves pills alone', () => {
      const theme = createTheme({ radii: { md: 6, lg: 12 } })
      expect(theme.radiusScale).toEqual({ ...radiusScale, md: 6, lg: 12 })
      expect(theme.borderRadius.xs).toBe(6)
      expect(theme.borderRadius.l).toBe(12)
      expect(theme.radius.lg).toBe(12)
      expect(theme.borderRadius.xxs).toBe(borderRadius.xxs)
      expect(theme.borderRadius.max).toBe(borderRadius.max)
      expect(theme.borderRadius.sheet).toBe(borderRadius.sheet)
    })

    it('sets one text style outright, after everything else', () => {
      const theme = createTheme({ fontScale: { step3: 17 }, typography: { body: { lineHeight: 28 } } })
      expect(theme.typography.body.fontSize).toBe(17)
      expect(theme.typography.body.lineHeight).toBe(28)
    })

    it('is the kit itself when the sizes named are the kit\'s own', () => {
      expect(createTheme({ fontScale: { step3: 14 }, radii: { md: 4 } })).toBe(defaultTheme)
    })
  })
})
