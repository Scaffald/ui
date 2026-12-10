/**
 * ListItem under a brand: every variant's text takes its ink, face and size
 * from the theme the builder is handed, and the kit's own when handed none.
 */

import { describe, expect, it } from 'vitest'
import { getListItemStyles } from '../ListItem.styles'
import type { ListItemVariant } from '../ListItem.types'
import { createTheme, defaultTheme } from '../../../theme/createTheme'
import { colors } from '../../../tokens/colors'

const brand = createTheme({
  colors: { text: { light: { primary: '#1d1b16', secondary: '#4c483f', tertiary: '#7a7468' } } },
  fonts: { body: { 400: 'Barlow_400Regular', 600: 'Barlow_600SemiBold' } },
  fontScale: { step3: 16 },
})

const variants: ListItemVariant[] = [
  'user-profile-01',
  'user-profile-02',
  'product',
  'search-result-01',
  'search-result-02',
  'search-result-03',
  'task',
  'song-title',
  'cloud-file',
  'phone-number',
  'integration',
]

describe('ListItem and a brand', () => {
  it('is unchanged without one', () => {
    for (const variant of variants) {
      expect(getListItemStyles(variant, 'light')).toEqual(getListItemStyles(variant, 'light', defaultTheme))
      expect(getListItemStyles(variant, 'dark')).toEqual(getListItemStyles(variant, 'dark', defaultTheme))
    }
    expect(getListItemStyles('task').title?.color).toBe(colors.text.light.primary)
  })

  it('sets titles in the brand ink and the face for their weight', () => {
    for (const variant of variants.filter((v) => v !== 'phone-number')) {
      expect(getListItemStyles(variant, 'light', brand).title?.color).toBe('#1d1b16')
    }
    // A semibold title takes the 600 face and is not emboldened again.
    expect(getListItemStyles('user-profile-01', 'light', brand).title).toMatchObject({
      fontFamily: 'Barlow_600SemiBold',
      fontWeight: '400',
    })
    expect(getListItemStyles('user-profile-01', 'light').title).toMatchObject({
      fontFamily: defaultTheme.fontFamily.body,
      fontWeight: '600',
    })
  })

  it('sets the quieter lines in the brand inks', () => {
    const profile = getListItemStyles('user-profile-01', 'light', brand)
    expect(profile.subtitle?.color).toBe('#7a7468')
    expect(profile.description?.color).toBe('#4c483f')
    expect(profile.subtitle?.fontFamily).toBe('Barlow_400Regular')
    expect(getListItemStyles('task', 'light', brand).metadata?.color).toBe('#7a7468')
  })

  it('takes its sizes from the theme scale', () => {
    const base = getListItemStyles('user-profile-01', 'light').title
    const next = getListItemStyles('user-profile-01', 'light', brand).title
    expect(base?.fontSize).toBe(defaultTheme.typographyVariants.paragraphMSemiBold.fontSize)
    expect(next?.fontSize).toBe(16)
    expect(next?.lineHeight).toBe(brand.typographyVariants.paragraphMSemiBold.lineHeight)
  })
})
