/**
 * Helper text under a disabled field keeps the helper colour.
 *
 * The line under a locked field is the one that says why it is locked
 * ("Managed by your admin"), so it must not take the disabled colour, which is
 * 2.9:1 on the light ground (Scaffald/SaaS#1539). The field and its label
 * still dim.
 */

import { render } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Input } from '../Input'
import { getFieldHelperStyle, getFieldLabelStyle } from '../field'
import { HelperText } from '../../HelperText'
import { ThemeProvider } from '../../../theme'
import { colors } from '../../../tokens/colors'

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

describe('helper text under a disabled field (Scaffald/SaaS#1539)', () => {
  it.each(['light', 'dark'] as const)('getFieldHelperStyle keeps text.tertiary in %s', (theme) => {
    expect(getFieldHelperStyle(theme, 'disabled').color).toBe(colors.text[theme].tertiary)
    expect(getFieldHelperStyle(theme, 'disabled')).toEqual(getFieldHelperStyle(theme, 'default'))
    // The label is what dims.
    expect(getFieldLabelStyle(theme, true).color).toBe(colors.text[theme].disabled)
  })

  it('still reads the error colour for an error', () => {
    expect(getFieldHelperStyle('light', 'error').color).toBe(colors.fg.light.error)
  })

  it.each(['light', 'dark'] as const)('HelperText type="disabled" draws text.tertiary in %s', (theme) => {
    const { getByText } = render(
      <ThemeProvider initialTheme={theme}>
        <HelperText type="disabled">Managed by your admin</HelperText>
        <HelperText>Shown on your profile</HelperText>
      </ThemeProvider>
    )
    expect(colorOf(getByText('Managed by your admin'))).toBe(rendered(colors.text[theme].tertiary))
    expect(colorOf(getByText('Managed by your admin'))).toBe(colorOf(getByText('Shown on your profile')))
    expect(colorOf(getByText('Managed by your admin'))).not.toBe(rendered(colors.text[theme].disabled))
  })

  it('a disabled Input draws its helper text in text.tertiary', () => {
    const { getByText } = render(
      <ThemeProvider initialTheme="light">
        <Input label="Email" value="a@b.co" disabled helperText="Managed by your admin" />
      </ThemeProvider>
    )
    expect(colorOf(getByText('Managed by your admin'))).toBe(rendered(colors.text.light.tertiary))
  })
})
