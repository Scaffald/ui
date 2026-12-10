/**
 * NotificationListItem under a brand: the row, its text and its actions take
 * their colours, faces and corners from the theme the builders are handed,
 * and the kit's own when they are handed none.
 */

import { describe, expect, it } from 'vitest'
import {
  getActionButtonStyles,
  getActionButtonTextStyles,
  getAvatarIndicatorStyles,
  getContainerStyles,
  getContentTextStyles,
  getLinkTextStyles,
  getTimestampTextStyles,
} from '../NotificationListItem.styles'
import { createTheme, defaultTheme } from '../../../theme/createTheme'
import { colors } from '../../../tokens/colors'

const brand = createTheme({
  colors: {
    primary: { 300: '#6bbfb3', 400: '#39a497', 500: '#07877a', 600: '#056f64', 700: '#04574f', 800: '#033f39' },
    text: { light: { primary: '#1d1b16', secondary: '#4c483f', tertiary: '#7a7468' } },
    bg: { light: { default: '#fffdf8', subtle: '#f6f4ef' } },
    border: { light: { default: '#d9d4c7' } },
  },
  fonts: { body: { 400: 'Barlow_400Regular', 500: 'Barlow_500Medium' } },
  radii: { lg: 12 },
})

describe('NotificationListItem and a brand', () => {
  it('is unchanged without one', () => {
    for (const theme of ['light', 'dark'] as const) {
      expect(getContainerStyles('hover', false, theme)).toEqual(getContainerStyles('hover', false, theme, defaultTheme))
      expect(getAvatarIndicatorStyles('#f00', theme)).toEqual(getAvatarIndicatorStyles('#f00', theme, defaultTheme))
      expect(getContentTextStyles('new', theme)).toEqual(getContentTextStyles('new', theme, defaultTheme))
      expect(getContentTextStyles('read', theme)).toEqual(getContentTextStyles('read', theme, defaultTheme))
      expect(getTimestampTextStyles(theme)).toEqual(getTimestampTextStyles(theme, defaultTheme))
      expect(getActionButtonStyles('primary', theme)).toEqual(getActionButtonStyles('primary', theme, defaultTheme))
      expect(getActionButtonStyles('secondary', theme)).toEqual(getActionButtonStyles('secondary', theme, defaultTheme))
      expect(getActionButtonTextStyles('secondary', theme)).toEqual(getActionButtonTextStyles('secondary', theme, defaultTheme))
      expect(getLinkTextStyles('read', theme)).toEqual(getLinkTextStyles('read', theme, defaultTheme))
    }
    // The kit's own look, value for value, as it was before the theme.
    expect(getContentTextStyles('new')).toMatchObject({
      fontFamily: defaultTheme.fontFamily.body,
      fontWeight: '500',
      fontSize: defaultTheme.fontSize.sm,
      lineHeight: defaultTheme.lineHeight.sm,
      color: colors.text.light.primary,
    })
    expect(getContentTextStyles('read').fontWeight).toBe('400')
    expect(getActionButtonStyles('primary').backgroundColor).toBe(colors.primary[600])
    expect(getActionButtonStyles('primary', 'dark').backgroundColor).toBe(colors.primary[500])
  })

  it('rules and washes the row with the brand', () => {
    const row = getContainerStyles('hover', false, 'light', brand)
    expect(row.borderBottomColor).toBe('#d9d4c7')
    expect(row.backgroundColor).toBe('#f6f4ef')
    expect(getAvatarIndicatorStyles('#f00', 'light', brand).borderColor).toBe('#fffdf8')
  })

  it('sets unread text in the brand face for its weight', () => {
    expect(getContentTextStyles('new', 'light', brand)).toMatchObject({
      fontFamily: 'Barlow_500Medium',
      fontWeight: '400',
      color: '#1d1b16',
    })
    expect(getContentTextStyles('read', 'light', brand)).toMatchObject({
      fontFamily: 'Barlow_400Regular',
      fontWeight: '400',
      color: '#4c483f',
    })
    expect(getTimestampTextStyles('light', brand).color).toBe('#7a7468')
  })

  it('fills the primary action with the brand ramp and rounds it on the theme', () => {
    expect(getActionButtonStyles('primary', 'light', brand).backgroundColor).toBe('#056f64')
    expect(getActionButtonStyles('primary', 'dark', brand).backgroundColor).toBe('#07877a')
    expect(getActionButtonStyles('primary', 'light', brand).borderRadius).toBe(12)
    expect(getActionButtonStyles('secondary', 'light', brand).borderColor).toBe('#d9d4c7')
    expect(getActionButtonTextStyles('secondary', 'light', brand).color).toBe('#4c483f')
  })

  it('draws links in the brand emphasis ink', () => {
    expect(getLinkTextStyles('read', 'light', brand).color).toBe(brand.colors.text.light.emphasis)
    expect(brand.colors.text.light.emphasis).not.toBe(colors.text.light.emphasis)
  })
})
