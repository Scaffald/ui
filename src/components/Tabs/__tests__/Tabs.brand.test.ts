/**
 * Tabs follows a brand: what a brand can change comes from the theme, and
 * without one every value is the kit's own.
 */

import { describe, expect, it } from 'vitest'
import { createTheme, defaultTheme } from '../../../theme/createTheme'
import { getTabContentStyles, getTabListStyles, getTabTriggerStyles } from '../Tabs.styles'
import { navFocusRing } from '../navInteraction'

const brand = createTheme({
  colors: {
    primary: { 50: '#fff1e6', 300: '#f4b27a', 500: '#c96a14', 600: '#b4530a' },
    gray: { 200: '#111111', 500: '#222222' },
    bg: { light: { default: '#fffaf5' } },
    accents: { light: { blue: '#b4530a' } },
  },
  fonts: { body: 'Inter' },
  fontScale: { step2: 13, step3: 15 },
  radii: { sm: 3, md: 7, lg: 13 },
})

const types = ['default', 'line', 'shadow', 'folder'] as const
const sizes = ['sm', 'md', 'lg'] as const
const themes = ['light', 'dark'] as const

describe('Tabs without a brand', () => {
  it('builds the same styles as with the default theme', () => {
    for (const theme of themes) {
      for (const type of types) {
        expect(getTabListStyles('horizontal', theme, { type })).toEqual(
          getTabListStyles('horizontal', theme, { type }, defaultTheme)
        )
        for (const size of sizes) {
          for (const selected of [true, false]) {
            expect(
              getTabTriggerStyles(type, 'primary', size, 'horizontal', selected, false, false, false, theme)
            ).toEqual(
              getTabTriggerStyles(type, 'primary', size, 'horizontal', selected, false, false, false, theme, 'auto', 1, defaultTheme)
            )
          }
        }
      }
      expect(getTabContentStyles('bordered', theme)).toEqual(getTabContentStyles('bordered', theme, defaultTheme))
      expect(navFocusRing(theme, true)).toEqual(navFocusRing(theme, true, undefined, defaultTheme))
    }
  })

  it('keeps the label sizes of the size matrix', () => {
    const label = (size: (typeof sizes)[number]) =>
      getTabTriggerStyles('default', 'primary', size, 'horizontal', false, false, false, false, 'light').text
    expect(label('sm')).toMatchObject({ fontSize: 12.5, lineHeight: 19 })
    expect(label('md')).toMatchObject({ fontSize: 14, lineHeight: 19 })
    expect(label('lg')).toMatchObject({ fontSize: 14, lineHeight: 22 })
  })
})

describe('Tabs with a brand', () => {
  it('takes colours, corners, type and the focus ring from the brand', () => {
    const trigger = getTabTriggerStyles('default', 'primary', 'sm', 'horizontal', true, false, false, false, 'light', 'auto', 1, brand)
    expect(trigger.text.color).toBe('#b4530a')
    expect(trigger.text.fontFamily).toBe('Inter')
    expect(trigger.text.fontSize).toBe(13)
    expect(getTabListStyles('horizontal', 'light', { type: 'shadow' }, brand).borderRadius).toBe(13)
    expect(getTabListStyles('horizontal', 'light', { type: 'line' }, brand).borderBottomColor).toBe('#111111')
    expect(getTabContentStyles('bordered', 'light', brand).container.borderRadius).toBe(13)
    expect(navFocusRing('light', true, undefined, brand)).toMatchObject({ outlineColor: '#b4530a' })
  })
})
