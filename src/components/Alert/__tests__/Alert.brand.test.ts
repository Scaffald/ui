/**
 * Alert under a brand: the style builders and the status tones take their colours from the theme
 * they are handed, and from the kit's own when handed none. Asserts the
 * builder directly, as Button.brand.test does.
 */

import { describe, expect, it } from 'vitest'
import { getAlertStyles } from '../Alert.styles'
import {
  getActionTextColor,
  getAlertColors,
  getAlertTone,
  getBackgroundColor,
  getBorderColor,
  getCloseIconColor,
  getIconColor,
  getTextColor,
} from '../Alert.utils'
import { getStatusTone, type StatusTone } from '../tone'
import { createTheme, defaultTheme } from '../../../theme/createTheme'

const ramp = (hue: string) =>
  Object.fromEntries(
    [50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((step) => [
      step,
      `#${hue}${String(step).padStart(4, '0')}`,
    ])
  )

const brand = createTheme({
  colors: { primary: ramp('aa'), error: ramp('ee'), success: ramp('55'), gray: ramp('99') },
  fonts: { body: { 400: 'Brand_400Regular', 600: 'Brand_600SemiBold' } },
  fontScale: { step2: 13, step3: 15, step5: 24 },
  radii: { md: 8, lg: 12 },
})

const TONES: StatusTone[] = ['info', 'success', 'warning', 'error', 'ai', 'neutral']

describe('Alert and a brand', () => {
  it('is unchanged without one', () => {
    for (const theme of ['light', 'dark'] as const) {
      expect(getAlertStyles(theme)).toEqual(getAlertStyles(theme, 1, defaultTheme))
      for (const tone of TONES) {
        expect(getStatusTone(theme, tone)).toEqual(getStatusTone(theme, tone, defaultTheme))
      }
      expect(getAlertColors('error', theme)).toEqual(getAlertColors('error', theme, defaultTheme))
      expect(getAlertTone('error', theme)).toEqual(getAlertTone('error', theme, defaultTheme))
      expect(getBackgroundColor('filled', 'error', theme)).toBe(
        getBackgroundColor('filled', 'error', theme, defaultTheme)
      )
      expect(getBorderColor('light', 'error', theme)).toBe(getBorderColor('light', 'error', theme, defaultTheme))
      expect(getTextColor('default', theme, 'title')).toBe(getTextColor('default', theme, 'title', defaultTheme))
      expect(getIconColor('default', 'error', theme)).toBe(getIconColor('default', 'error', theme, defaultTheme))
      expect(getCloseIconColor('default', theme)).toBe(getCloseIconColor('default', theme, defaultTheme))
      expect(getActionTextColor('default', 'error', theme)).toBe(
        getActionTextColor('default', 'error', theme, defaultTheme)
      )
    }
  })

  it('fills the primary button of the modal alert from the brand ramp', () => {
    expect(getAlertStyles('light', 1, brand).buttonPrimary.backgroundColor).toBe(brand.colors.primary[500])
    expect(getAlertStyles('dark', 1, brand).buttonPrimary.backgroundColor).toBe(brand.colors.primary[400])
    expect(getAlertStyles('light').buttonPrimary.backgroundColor).toBe(defaultTheme.colors.primary[500])
  })

  it('reads each status tone from the brand ramp, step for step', () => {
    expect(getStatusTone('light', 'error', brand)).toMatchObject({
      surface: brand.colors.error[50],
      border: brand.colors.error[200],
      accent: brand.colors.error[600],
      text: brand.colors.error[700],
      solid: brand.colors.error[600],
    })
    expect(getStatusTone('dark', 'success', brand).surface).toBe(brand.colors.success[900])
    expect(getStatusTone('light', 'neutral', brand).solid).toBe(brand.colors.gray[900])
  })

  it('passes the brand through the colour helpers of the inline alert', () => {
    expect(getBackgroundColor('filled', 'error', 'light', brand)).toBe(brand.colors.error[600])
    expect(getBorderColor('light', 'error', 'light', brand)).toBe(brand.colors.error[200])
    expect(getIconColor('default', 'error', 'light', brand)).toBe(brand.colors.error[600])
    expect(getActionTextColor('default', 'error', 'light', brand)).toBe(brand.colors.error[700])
    expect(getTextColor('default', 'light', 'title', brand)).toBe(brand.colors.text.light.primary)
    expect(getTextColor('default', 'light', 'title', brand)).not.toBe(defaultTheme.colors.text.light.primary)
    expect(getCloseIconColor('default', 'light', brand)).toBe(brand.colors.icon.light.muted)
    expect(getAlertColors('error', 'light', brand).bgFilled).toBe(brand.colors.error[600])
    expect(getAlertTone('error', 'light', brand).text).toBe(brand.colors.error[700])
  })
})
