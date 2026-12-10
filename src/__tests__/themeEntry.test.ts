import { describe, expect, it } from 'vitest'
import * as entry from '../theme-only'
import * as theme from '../theme'
import * as navigation from '../navigation'

describe('the theme subpath entry', () => {
  it('hands out the same providers and context the components read', () => {
    expect(entry.ThemeContext).toBe(theme.ThemeContext)
    expect(entry.ThemeProvider).toBe(theme.ThemeProvider)
    expect(entry.useThemeContext).toBe(theme.useThemeContext)
    expect(entry.defaultTheme).toBe(theme.defaultTheme)
    expect(entry.createTheme).toBe(theme.createTheme)
    expect(entry.LinkProvider).toBe(navigation.LinkProvider)
    expect(entry.useLink).toBe(navigation.useLink)
  })

  it('is declared in the package exports and the build', async () => {
    const pkg = (await import('../../package.json')).default as { exports: Record<string, { source: string }> }
    expect(pkg.exports['./theme'].source).toBe('./src/theme-only.ts')
  })
})
