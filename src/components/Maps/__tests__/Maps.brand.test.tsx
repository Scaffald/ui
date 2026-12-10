/**
 * Maps under a brand. There is no style builder here; the pin's default
 * colour is an inline style, which does reach the DOM, so it is read back.
 */

import type { ReactElement } from 'react'
import { render } from '@testing-library/react-native'
import { describe, expect, it } from 'vitest'
import { MapPin } from '../MapPin'
import { ThemeProvider } from '../../../theme/ThemeProvider'
import { createTheme, type Theme } from '../../../theme/createTheme'
import { colors } from '../../../tokens/colors'

const brand = createTheme({ colors: { primary: { 500: '#07877a' } } })

function pin(element: ReactElement, theme?: Theme): string {
  const { container } = render(
    <ThemeProvider theme="light" onThemeChange={() => {}} brand={theme}>
      {element}
    </ThemeProvider>
  )
  return container.innerHTML
}

/** A hex colour as the browser writes it back. */
function rgb(hex: string): string {
  const n = parseInt(hex.slice(1), 16)
  return `rgb(${n >> 16}, ${(n >> 8) & 255}, ${n & 255})`
}

describe('MapPin and a brand', () => {
  it('is the kit accent without one', () => {
    expect(pin(<MapPin id="a" />)).toContain(rgb(colors.primary[500]))
  })

  it('is the brand accent with one, unless the pin names its colour', () => {
    expect(pin(<MapPin id="a" />, brand)).toContain(rgb('#07877a'))
    const named = pin(<MapPin id="a" color="#123456" />, brand)
    expect(named).toContain(rgb('#123456'))
    expect(named).not.toContain(rgb('#07877a'))
  })
})
