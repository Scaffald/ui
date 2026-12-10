/**
 * Theme subpath export: the providers and the theme, without the components.
 *
 * An app that splits its code by route mounts the providers once, at its root,
 * in the bundle every page loads. Imported from the package's main entry they
 * bring that entry with them, and every component any page uses then lands in
 * the same shared bundle. From here they bring only the tokens.
 *
 * @example
 * import { ThemeProvider, LinkProvider, createTheme } from '@scaffald/ui/theme'
 *
 * These are the same modules the main entry re-exports, so a provider mounted
 * from here is the one components imported from `@scaffald/ui` read.
 */

export { ThemeProvider, useThemeContext, useThemeTokens, ThemeContext, createTheme, defaultTheme, useTheme } from './theme'
export type {
  Theme,
  ThemeOverrides,
  ThemeFont,
  FontRole,
  ThemeColorTokens,
  ThemeContextValue,
  ThemeMode,
  ThemeProviderProps,
} from './theme'
export { LinkProvider, useLink } from './navigation'
export type {
  LinkComponent,
  LinkComponentProps,
  LinkProps,
  LinkProviderProps,
  LinkTarget,
  UseLinkOptions,
  UseLinkResult,
} from './navigation'
