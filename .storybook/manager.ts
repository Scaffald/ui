/**
 * Storybook manager (the chrome around the canvas): brand theme, and keep the
 * chrome in step with the toolbar's light/dark switch.
 *
 * The `theme` global is the single source of truth. The preview decorator
 * themes the components and the canvas from it, preview.tsx themes the docs
 * pages from it, and this file themes the sidebar, toolbar and addon panel
 * from it — so one click flips everything.
 */
import { GLOBALS_UPDATED, SET_GLOBALS } from 'storybook/internal/core-events'
import { addons } from 'storybook/internal/manager-api'
import { scaffaldThemes } from './theme'

type Mode = 'light' | 'dark'

/** Before the preview has reported its globals: URL first, then the OS. */
function initialMode(): Mode {
  if (typeof window === 'undefined') return 'light'
  const fromUrl = new URLSearchParams(window.location.search).get('globals') ?? ''
  if (/theme:dark/.test(fromUrl)) return 'dark'
  if (/theme:light/.test(fromUrl)) return 'light'
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

addons.setConfig({
  theme: scaffaldThemes[initialMode()],
  panelPosition: 'bottom',
  sidebar: {
    showRoots: true,
  },
  toolbar: {
    // The theme switch replaces the backgrounds picker (see preview.tsx).
    'storybook/background': { hidden: true },
  },
})

addons.register('scaffald/theme-sync', (api) => {
  let current: Mode | null = null
  const apply = (globals?: Record<string, unknown>) => {
    const mode: Mode = globals?.theme === 'dark' ? 'dark' : 'light'
    if (mode === current) return
    current = mode
    api.setOptions({ theme: scaffaldThemes[mode] })
  }
  api.on(SET_GLOBALS, ({ globals }: { globals: Record<string, unknown> }) => apply(globals))
  api.on(GLOBALS_UPDATED, ({ globals }: { globals: Record<string, unknown> }) => apply(globals))
})
