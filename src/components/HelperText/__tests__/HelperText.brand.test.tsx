/**
 * HelperText has no style builder, so the brand is read back through the DOM:
 * the message colour under a provider with a brand, and without one.
 */

import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { HelperText } from '../HelperText'
import { ThemeProvider } from '../../../theme'
import { colors } from '../../../tokens/colors'
import { brand } from '../../Input/__tests__/fieldBrand'

const colorOf = (el: HTMLElement) => window.getComputedStyle(el).color

/** The same token, read back through the DOM, so formats compare equal. */
function rendered(token: string): string {
  const probe = document.createElement('span')
  probe.style.color = token
  document.body.appendChild(probe)
  const value = window.getComputedStyle(probe).color
  probe.remove()
  return value
}

describe('HelperText and a brand', () => {
  it('is unchanged without one', () => {
    const { getByText } = render(
      <ThemeProvider initialTheme="light">
        <HelperText>Shown on your profile</HelperText>
        <HelperText type="error">Required</HelperText>
      </ThemeProvider>
    )
    expect(colorOf(getByText('Shown on your profile'))).toBe(rendered(colors.text.light.tertiary))
    expect(colorOf(getByText('Required'))).toBe(rendered(colors.fg.light.error))
  })

  it('draws the message in the brand colours', () => {
    const { getByText } = render(
      <ThemeProvider initialTheme="light" brand={brand}>
        <HelperText>Shown on your profile</HelperText>
        <HelperText type="error">Required</HelperText>
      </ThemeProvider>
    )
    expect(colorOf(getByText('Shown on your profile'))).toBe(rendered(brand.colors.text.light.tertiary))
    expect(colorOf(getByText('Required'))).toBe(rendered(brand.colors.fg.light.error))
    expect(rendered(brand.colors.fg.light.error)).not.toBe(rendered(colors.fg.light.error))
  })
})
