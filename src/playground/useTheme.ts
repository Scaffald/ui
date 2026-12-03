/**
 * Theme hook for accessing and managing theme state
 *
 * Reads the playground's own ThemeProvider when there is one, and otherwise
 * falls back to the kit's ThemeProvider (src/theme). Storybook wraps every
 * story in the kit's provider and drives it from the toolbar, so the
 * playground used to throw "useTheme must be used within a ThemeProvider"
 * there, and Playground/Inputs never rendered (Scaffald/SaaS#1483).
 */

import { useContext } from 'react'
import { ThemeContext as KitThemeContext } from '../theme/ThemeProvider'
import { ThemeContext } from './ThemeProvider'

export type ThemeMode = 'light' | 'dark'

export function useTheme() {
  const context = useContext(ThemeContext)
  const kit = useContext(KitThemeContext)

  if (context) return context
  if (kit) {
    return {
      theme: kit.theme as ThemeMode,
      setTheme: (theme: ThemeMode) => kit.setTheme(theme),
      toggleTheme: kit.toggleTheme,
    }
  }

  throw new Error('useTheme must be used within a ThemeProvider')
}
