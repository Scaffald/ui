/**
 * PasswordStrength has no exported style builder, so the brand is read back
 * through the DOM: the strength word takes the role colour of the theme in force.
 */

import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PasswordStrength } from '../PasswordStrength'
import { ThemeProvider } from '../../../theme'
import { colors } from '../../../tokens/colors'
import { brand } from '../../Input/__tests__/fieldBrand'

const colorOf = (el: HTMLElement) => window.getComputedStyle(el).color

function rendered(token: string): string {
  const probe = document.createElement('span')
  probe.style.color = token
  document.body.appendChild(probe)
  const value = window.getComputedStyle(probe).color
  probe.remove()
  return value
}

describe('PasswordStrength and a brand', () => {
  it('is unchanged without one', () => {
    const { getByText } = render(
      <ThemeProvider initialTheme="light">
        <PasswordStrength strength="strong" />
      </ThemeProvider>
    )
    expect(colorOf(getByText('Strong'))).toBe(rendered(colors.fg.light.success))
  })

  it('draws the strength word and the checklist in the brand colours', () => {
    const { getByText } = render(
      <ThemeProvider initialTheme="light" brand={brand}>
        <PasswordStrength strength="too-weak" />
        <PasswordStrength variant="checklist" requirements={[{ label: 'One number', met: true }]} />
      </ThemeProvider>
    )
    expect(colorOf(getByText('Too weak'))).toBe(rendered(brand.colors.fg.light.error))
    expect(colorOf(getByText('One number'))).toBe(rendered(brand.colors.text.light.secondary))
    expect(rendered(brand.colors.fg.light.error)).not.toBe(rendered(colors.fg.light.error))
  })
})
