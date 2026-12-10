/**
 * Sidebar follows a brand: what a brand can change comes from the theme, and
 * without one every value is the kit's own.
 */

import { describe, expect, it } from 'vitest'
import { createTheme, defaultTheme } from '../../../theme/createTheme'
import { getSidebarStyles } from '../Sidebar.styles'
import { getSidebarFooterStyles } from '../SidebarFooter.styles'
import { getSidebarHeaderStyles } from '../SidebarHeader.styles'
import { getSidebarItemGroupStyles } from '../SidebarItemGroup.styles'
import { getIconColor, getSidebarMenuItemStyles } from '../SidebarMenuItem.styles'
import { getSidebarWidgetStyles } from '../SidebarWidget.styles'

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

const themes = ['light', 'dark'] as const
const states = ['default', 'hover', 'active', 'disabled'] as const

describe('Sidebar without a brand', () => {
  it('builds the same styles as with the default theme', () => {
    for (const theme of themes) {
      expect(getSidebarStyles('main', theme, false, 280, 72)).toEqual(
        getSidebarStyles('main', theme, false, 280, 72, 'fixed', true, 200, defaultTheme)
      )
      expect(getSidebarFooterStyles(theme, false)).toEqual(getSidebarFooterStyles(theme, false, defaultTheme))
      expect(getSidebarHeaderStyles(theme, false)).toEqual(getSidebarHeaderStyles(theme, false, defaultTheme))
      expect(getSidebarItemGroupStyles(theme)).toEqual(getSidebarItemGroupStyles(theme, defaultTheme))
      expect(getSidebarWidgetStyles(theme, 40)).toEqual(getSidebarWidgetStyles(theme, 40, defaultTheme))
      for (const state of states) {
        for (const tone of ['tint', 'solid'] as const) {
          expect(getSidebarMenuItemStyles('default', state, theme, false, '#123456', tone)).toEqual(
            getSidebarMenuItemStyles('default', state, theme, false, '#123456', tone, defaultTheme)
          )
          expect(getIconColor(state, theme, tone)).toBe(getIconColor(state, theme, tone, defaultTheme))
        }
      }
    }
  })
})

describe('Sidebar with a brand', () => {
  it('takes colours, corners and type from the brand', () => {
    const main = getSidebarStyles('main', 'light', false, 280, 72, 'fixed', true, 200, brand)
    expect(main.activeColor).toBe('#c96a14')
    expect(main.container.backgroundColor).toBe('#fffaf5')
    expect(main.container.borderRightColor).toBe('#111111')
    expect(getIconColor('active', 'light', 'tint', brand)).toBe('#b4530a')
    expect(getSidebarItemGroupStyles('light', brand).divider.borderTopColor).toBe('#111111')
    expect(getSidebarFooterStyles('light', false, brand).actionButton.borderRadius).toBe(7)
    expect(getSidebarFooterStyles('light', false, brand).userName.fontFamily).toBe('Inter')
    expect(getSidebarHeaderStyles('light', false, brand).title.fontSize).toBe(15)
    expect(getSidebarWidgetStyles('light', 40, brand).upgradeButton.backgroundColor).toBe('#c96a14')
  })
})
