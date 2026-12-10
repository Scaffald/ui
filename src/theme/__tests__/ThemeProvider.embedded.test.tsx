/**
 * An embedded provider supplies the theme and leaves the page alone: no
 * wrapper of its own, and nothing written to the page's ground or scheme.
 */

import { render } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { Text } from 'react-native'
import { ThemeProvider, useThemeContext } from '../ThemeProvider'
import { createTheme } from '../createTheme'

const brand = createTheme({ name: 'test', colors: { primary: { 600: '#056f64' } } })

function Probe() {
  const { theme, tokens } = useThemeContext()
  return <Text testID="probe">{`${theme} ${tokens.name}`}</Text>
}

beforeEach(() => {
  document.body.style.backgroundColor = ''
  document.documentElement.style.colorScheme = ''
  document.documentElement.style.removeProperty('--scaffald-focus-ring')
})

describe('ThemeProvider embedded', () => {
  it('renders its children with no element of its own', () => {
    const { container, getByTestId } = render(
      <ThemeProvider embedded brand={brand} initialTheme="dark">
        <Probe />
      </ThemeProvider>
    )
    expect(container.firstElementChild).toBe(getByTestId('probe'))
    expect(getByTestId('probe').textContent).toBe('dark test')
  })

  it('wraps them in its painted ground by default', () => {
    const { container, getByTestId } = render(
      <ThemeProvider initialTheme="dark">
        <Probe />
      </ThemeProvider>
    )
    expect(container.firstElementChild).not.toBe(getByTestId('probe'))
    expect(container.firstElementChild?.contains(getByTestId('probe'))).toBe(true)
  })

  it('does not set the page background or colour scheme', () => {
    render(
      <ThemeProvider embedded initialTheme="dark">
        <Probe />
      </ThemeProvider>
    )
    expect(document.body.style.backgroundColor).toBe('')
    expect(document.documentElement.style.colorScheme).toBe('')
    // The focus ring's own properties are still published.
    expect(document.documentElement.style.getPropertyValue('--scaffald-focus-ring')).not.toBe('')
  })

  it('sets both by default', () => {
    render(
      <ThemeProvider initialTheme="dark">
        <Probe />
      </ThemeProvider>
    )
    expect(document.body.style.backgroundColor).not.toBe('')
    expect(document.documentElement.style.colorScheme).toBe('dark')
  })
})
