/**
 * Avatar under a brand: the initials disc takes its fill, ink and ring from
 * the theme it is handed, and from the kit's own when it is handed none.
 */

import { describe, expect, it } from 'vitest'
import { getAvatarColors } from '../Avatar'
import { createTheme, defaultTheme } from '../../../theme/createTheme'
import { colors } from '../../../tokens/colors'

const brand = createTheme({
  colors: {
    primary: { 100: '#d6efeb', 300: '#6bbfb3', 400: '#39a497', 600: '#056f64', 700: '#04574f', 900: '#022b27' },
    bg: { light: { muted: '#ece8df' } },
  },
})

describe('Avatar and a brand', () => {
  it('is unchanged without one', () => {
    for (const color of ['gray', 'primary', 'info', 'success', 'warning', 'error'] as const) {
      expect(getAvatarColors(color, 'light')).toEqual(getAvatarColors(color, 'light', defaultTheme))
      expect(getAvatarColors(color, 'dark')).toEqual(getAvatarColors(color, 'dark', defaultTheme))
    }
    expect(getAvatarColors('primary', 'light').backgroundColor).toBe(colors.primary[100])
  })

  it('tints from the brand ramp, inverted for dark the same way', () => {
    expect(getAvatarColors('primary', 'light', brand)).toEqual({
      backgroundColor: '#d6efeb',
      textColor: '#04574f',
      ringColor: '#056f64',
    })
    expect(getAvatarColors('primary', 'dark', brand)).toEqual({
      backgroundColor: '#022b27',
      textColor: '#6bbfb3',
      ringColor: '#39a497',
    })
  })

  it('reads the neutral disc from the brand semantic tokens', () => {
    expect(getAvatarColors('gray', 'light', brand).backgroundColor).toBe('#ece8df')
    // A ramp the brand did not change keeps the kit's values.
    expect(getAvatarColors('error', 'light', brand)).toEqual(getAvatarColors('error', 'light'))
  })
})
