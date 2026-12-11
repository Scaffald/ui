/**
 * Theme Provider for managing light/dark mode
 * Provides theme context and persistence via localStorage (Web) or AsyncStorage (Native).
 * Also listens to system appearance changes.
 */

import type React from 'react'
import { createContext, useState, useEffect, useCallback, useContext } from 'react'
import { View, StyleSheet, Platform, Appearance, type ColorSchemeName } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import type { ThemeMode, ResolvedThemeMode } from '../tokens/colors'
import { defaultTheme, type Theme } from './createTheme'

// Re-export ThemeMode and ResolvedThemeMode for convenience
export type { ThemeMode, ResolvedThemeMode } from '../tokens/colors'

export interface ThemeContextValue {
  theme: ResolvedThemeMode
  setTheme: (theme: ThemeMode) => void
  toggleTheme: () => void
  /**
   * The colours and typefaces in force: the kit's own unless a provider was
   * given a `brand` (see `createTheme`). Components read tokens from here, not
   * from the token modules, so they follow the brand.
   */
  tokens: Theme
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)

const DEFAULT_THEME_VALUE: ThemeContextValue = {
  theme: 'light',
  setTheme: () => {},
  toggleTheme: () => {},
  tokens: defaultTheme,
}

export function useThemeContext(): ThemeContextValue {
  const context = useContext(ThemeContext)
  if (!context) {
    if (typeof __DEV__ !== 'undefined' && __DEV__) {
      console.warn(
        '[beyond-ui] useThemeContext was used outside a ThemeProvider. Wrap your app (or the component tree that uses theme) with <ThemeProvider> from @scaffald/ui.'
      )
    }
    return DEFAULT_THEME_VALUE
  }
  return context
}

const THEME_STORAGE_KEY = 'beyond-ui-theme'

export interface ThemeProviderProps {
  children: React.ReactNode
  /** Uncontrolled: initial theme. Ignored when theme + onThemeChange are provided. */
  initialTheme?: ThemeMode
  /** Controlled: current resolved theme (light/dark). */
  theme?: ResolvedThemeMode
  /** Controlled: called when user requests a theme change. When both theme and onThemeChange are set, provider is controlled. */
  onThemeChange?: (preference: ThemeMode) => void
  /**
   * A brand's colours and typefaces, from `createTheme`. Omitted, a provider
   * uses its parent's, and the outermost one the kit's own look.
   */
  brand?: Theme
  /**
   * For a provider inside a page that is already laid out and painted by
   * something else: a site adopting the kit a section at a time, a widget on
   * another page. An embedded provider supplies the theme and nothing more:
   *
   * - no wrapping element: the children are rendered as they are, so the
   *   provider takes no part in layout (by default it wraps them in a
   *   `flex: 1` view painted with the theme's ground);
   * - on web it does not set the page's `background-color` or `color-scheme`.
   *
   * It still publishes the focus ring's custom properties, which only the
   * kit's own focus styles read.
   */
  embedded?: boolean
}

function isControlled(props: ThemeProviderProps): boolean {
  return props.theme !== undefined && props.onThemeChange !== undefined
}

function resolveTheme(preference: ThemeMode, colorScheme: ColorSchemeName | null | undefined): ResolvedThemeMode {
  if (preference === 'system') {
    return colorScheme === 'dark' ? 'dark' : 'light'
  }
  return preference
}

/**
 * Publish the theme to the document on web, for the CSS that lives outside
 * React — the app's global stylesheet, `:focus-visible` rules, scrollbars and
 * native form controls. Only the outermost provider does this: a nested
 * provider that forces a theme on a subtree must not repaint the page's.
 *
 *   --scaffald-focus-ring      focusRing[theme].color
 *   --scaffald-focus-ring-gap  focusRing[theme].gap (the page colour)
 *   color-scheme               light | dark
 */
function usePublishThemeToDocument(
  theme: ResolvedThemeMode,
  isRoot: boolean,
  tokens: Theme,
  embedded: boolean
) {
  useEffect(() => {
    if (!isRoot || Platform.OS !== 'web' || typeof document === 'undefined') return
    const root = document.documentElement
    root.style.setProperty('--scaffald-focus-ring', tokens.focusRing[theme].color)
    root.style.setProperty('--scaffald-focus-ring-gap', tokens.focusRing[theme].gap)
    // The page's own scheme belongs to whoever paints the page.
    if (!embedded) root.style.colorScheme = theme
  }, [theme, isRoot, tokens, embedded])
}

export function ThemeProvider(props: ThemeProviderProps) {
  const controlled = isControlled(props)
  const { children } = props
  const parent = useContext(ThemeContext)
  const isRoot = parent === null
  const tokens = props.brand ?? parent?.tokens ?? defaultTheme
  const colors = tokens.colors
  const embedded = props.embedded === true

  // Controlled: use props; Uncontrolled: use internal state
  const [themePreference, setThemePreference] = useState<ThemeMode>(
    controlled && props.theme != null ? (props.theme as ThemeMode) : (props.initialTheme ?? 'system')
  )
  const [resolved, setResolved] = useState<ResolvedThemeMode>(
    controlled && props.theme != null ? props.theme : resolveTheme(props.initialTheme ?? 'system', Appearance.getColorScheme())
  )
  const [isReady, setIsReady] = useState(controlled)

  // Initialize theme from storage (uncontrolled only)
  useEffect(() => {
    if (controlled) return
    let isMounted = true

    const initializeTheme = async () => {
      try {
        let stored: string | null = null
        if (Platform.OS === 'web') {
          stored = typeof window !== 'undefined' ? localStorage.getItem(THEME_STORAGE_KEY) : null
        } else if (AsyncStorage) {
          stored = await AsyncStorage.getItem(THEME_STORAGE_KEY)
        }

        if (isMounted) {
          if (stored === 'light' || stored === 'dark' || stored === 'system') {
            setThemePreference(stored as ThemeMode)
            setResolved(resolveTheme(stored as ThemeMode, Appearance.getColorScheme()))
          } else {
            const init = props.initialTheme ?? 'system'
            setThemePreference(init)
            setResolved(resolveTheme(init, Appearance.getColorScheme()))
          }
          setIsReady(true)
        }
      } catch (_e) {
        if (isMounted) {
          setThemePreference(props.initialTheme ?? 'system')
          setResolved(resolveTheme(props.initialTheme ?? 'system', Appearance.getColorScheme()))
          setIsReady(true)
        }
      }
    }

    initializeTheme()

    return () => {
      isMounted = false
    }
  }, [controlled, props.initialTheme])

  // Listen to system theme changes (uncontrolled only)
  useEffect(() => {
    if (controlled) return
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      setResolved(resolveTheme(themePreference, colorScheme))
    })

    return () => subscription.remove()
  }, [controlled, themePreference])

  // Update resolved when preference changes (uncontrolled only)
  useEffect(() => {
    if (controlled) return
    setResolved(resolveTheme(themePreference, Appearance.getColorScheme()))
  }, [controlled, themePreference])

  // Sync resolved from controlled theme
  useEffect(() => {
    if (controlled && props.theme != null) {
      setResolved(props.theme)
    }
  }, [controlled, props.theme])

  // Persist theme changes when they occur, and apply body styles on web (uncontrolled only)
  useEffect(() => {
    if (controlled || !isReady) return

    const persistTheme = async () => {
      try {
        if (Platform.OS === 'web' && typeof window !== 'undefined') {
          localStorage.setItem(THEME_STORAGE_KEY, themePreference)
          if (!embedded) {
            document.body.style.backgroundColor =
              resolved === 'light' ? colors.bg.light.default : colors.bg.dark.default
          }
        } else if (AsyncStorage) {
          await AsyncStorage.setItem(THEME_STORAGE_KEY, themePreference)
        }
      } catch (_e) {
        // ignore storage errors
      }
    }

    persistTheme()
  }, [controlled, themePreference, resolved, isReady, colors, embedded])

  const setTheme = useCallback(
    (newTheme: ThemeMode) => {
      if (controlled && props.onThemeChange) {
        props.onThemeChange(newTheme)
      } else {
        setThemePreference(newTheme)
      }
    },
    [controlled, props]
  )

  const toggleTheme = useCallback(() => {
    if (controlled && props.onThemeChange) {
      const next: ThemeMode = resolved === 'light' ? 'dark' : 'light'
      props.onThemeChange(next)
    } else {
      setThemePreference((prev) => {
        const currentResolved = resolveTheme(prev, Appearance.getColorScheme())
        return currentResolved === 'light' ? 'dark' : 'light'
      })
    }
  }, [controlled, resolved, props])

  usePublishThemeToDocument(resolved, isRoot, tokens, embedded)

  const value: ThemeContextValue = {
    theme: resolved,
    setTheme,
    toggleTheme,
    tokens,
  }

  const containerStyle = {
    ...styles.container,
    backgroundColor: resolved === 'light' ? colors.bg.light.default : colors.bg.dark.default,
  }

  return (
    <ThemeContext.Provider value={value}>
      {embedded ? children : <View style={containerStyle}>{children}</View>}
    </ThemeContext.Provider>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
})

/**
 * The tokens in force, whole: `colors` with its ramps and both modes,
 * `typography`, `focusRing`, `font()`. For style builders that pick the mode
 * themselves (`tokens.colors.bg[theme].default`); `useTheme()` returns the
 * same tokens already narrowed to the current mode.
 */
export function useThemeTokens(): Theme {
  return useThemeContext().tokens
}
