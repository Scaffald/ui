/**
 * Radio under a brand: the (deprecated) colour config follows the theme it is
 * handed, and the kit's own when handed none. The circle itself is coloured by
 * `selectionColors` (Button/interaction), covered by Button.brand.test.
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

import { getRadioColorConfig } from '../Radio.styles'

describe('Radio and a brand', () => {
  it('is unchanged without one', () => {
    expect(getRadioColorConfig(false, true, 'primary', false, 'light')).toEqual(
      getRadioColorConfig(false, true, 'primary', false, 'light', defaultTheme)
    )
    expect(getRadioColorConfig(false, true, 'primary', false, 'light').border).toBe(colors.primary[600])
  })

  it('fills with the brand ramp', () => {
    const config = getRadioColorConfig(false, true, 'primary', false, 'light', brand)
    expect(config).toMatchObject({ border: '#056f64', background: '#056f64', backgroundHover: '#04574f' })
  })
})
