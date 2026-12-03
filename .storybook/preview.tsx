import { DocsContainer, type DocsContainerProps } from '@storybook/blocks'
import type { Decorator, Preview } from '@storybook/react'
import { type PropsWithChildren, useEffect, useState } from 'react'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { GLOBALS_UPDATED } from 'storybook/internal/core-events'
import { ThemeProvider } from '../src/theme'
import { colors } from '../src/tokens/colors'
import { scaffaldThemes } from './theme'

type Mode = 'light' | 'dark'
type Surface = 'default' | 'subtle' | 'muted'

const asMode = (value: unknown): Mode => (value === 'dark' ? 'dark' : 'light')
const asSurface = (value: unknown): Surface => (value === 'subtle' || value === 'muted' ? value : 'default')

/** The OS preference, so a first visit in dark mode is not a white flash. */
const prefersDark = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-color-scheme: dark)').matches

/**
 * Theme every story from the `theme` global, and paint the canvas ground from
 * the kit's tokens. The ground is set on <body> rather than on a wrapper so a
 * `centered` story still sits on a full-bleed, correctly themed canvas (a
 * wrapper div only covered the story's own box). In docs mode the themed
 * docs container below owns the page and story-block colour.
 */
const withScaffaldTheme: Decorator = (Story, context) => {
  const theme = asMode(context.globals?.theme)
  const surface = asSurface(context.globals?.surface)
  const ground = colors.bg[theme][surface]
  const isDocs = context.viewMode === 'docs'

  useEffect(() => {
    if (isDocs || typeof document === 'undefined') return
    document.body.style.backgroundColor = ground
    document.body.style.color = colors.text[theme].primary
    document.documentElement.style.colorScheme = theme
    document.documentElement.dataset.theme = theme
  }, [ground, theme, isDocs])

  return (
    // SafeAreaProvider: ToastContainer and other overlays read the insets and
    // throw without a provider, which broke every Toast story.
    <SafeAreaProvider>
      {/* Controlled: the toolbar is the source of truth. With initialTheme a
          preference stored in localStorage won and the toolbar did nothing. */}
      <ThemeProvider theme={theme} onThemeChange={() => {}}>
        <div data-theme={theme} style={{ color: colors.text[theme].primary }}>
          <Story />
        </div>
      </ThemeProvider>
    </SafeAreaProvider>
  )
}

/**
 * Docs pages follow the same `theme` global as the canvas. Storybook's docs
 * theme is otherwise a static parameter, which is why autodocs pages stayed
 * white while the stories on them went dark.
 */
function ThemedDocsContainer({ children, context }: PropsWithChildren<DocsContainerProps>) {
  const store = (context as unknown as { store?: { userGlobals?: { get?: () => Record<string, unknown> } } }).store
  const [mode, setMode] = useState<Mode>(() => asMode(store?.userGlobals?.get?.()?.theme))

  useEffect(() => {
    const channel = (context as unknown as { channel?: { on: Function; off: Function } }).channel
    if (!channel) return
    const onUpdate = ({ globals }: { globals: Record<string, unknown> }) => setMode(asMode(globals?.theme))
    channel.on(GLOBALS_UPDATED, onUpdate)
    return () => channel.off(GLOBALS_UPDATED, onUpdate)
  }, [context])

  useEffect(() => {
    if (typeof document === 'undefined') return
    document.body.style.backgroundColor = colors.bg[mode].default
    document.documentElement.style.colorScheme = mode
    document.documentElement.dataset.theme = mode
  }, [mode])

  return (
    <DocsContainer context={context} theme={scaffaldThemes[mode]}>
      {children}
    </DocsContainer>
  )
}

const preview: Preview = {
  // Every component gets a Docs page (props table + all its stories), which is
  // also what the docs site embeds. A story file can opt out with `tags: ['!autodocs']`.
  tags: ['autodocs'],
  initialGlobals: {
    theme: prefersDark ? 'dark' : 'light',
    surface: 'default',
  },
  parameters: {
    actions: { argTypesRegex: '^on[A-Z].*' },
    controls: {
      expanded: true,
      sort: 'requiredFirst',
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    // The canvas colour is driven by the Theme and Surface toolbar items, from
    // the tokens, so the backgrounds addon's fixed swatches are switched off: a
    // "dark" background behind light-themed components was never a real state.
    backgrounds: { disable: true },
    docs: {
      container: ThemedDocsContainer,
    },
    options: {
      // Category order (see ./categories.ts — kept in sync by hand, because
      // Storybook serialises this parameter and it cannot import).
      storySort: {
        method: 'alphabetical',
        order: [
          'Introduction',
          'Foundations',
          ['Tokens', ['Colors', 'Typography', 'Spacing', 'Radius', 'Elevation', 'Motion', '*'], '*'],
          'Actions',
          'Forms',
          'Surfaces',
          'Data display',
          'Navigation',
          'Patterns',
          'Components',
          'Examples',
          'Playground',
          '*',
        ],
      },
    },
    viewport: {
      viewports: {
        phone: {
          name: 'Phone (390)',
          type: 'mobile',
          styles: { width: '390px', height: '844px' },
        },
        tablet: {
          name: 'Tablet (768)',
          type: 'tablet',
          styles: { width: '768px', height: '1024px' },
        },
        desktop: {
          name: 'Laptop (1280)',
          type: 'desktop',
          styles: { width: '1280px', height: '800px' },
        },
        // The redesign's reference width. The prototype's desktop shots are
        // 1440, and the components that wrap (MetricRow at 640, Lane at its
        // `stackBelow`) read differently either side of 1280, so both are worth
        // having in the toolbar.
        desktopWide: {
          name: 'Desktop (1440)',
          type: 'desktop',
          styles: { width: '1440px', height: '900px' },
        },
      },
    },
  },
  decorators: [withScaffaldTheme],
  globalTypes: {
    theme: {
      description: 'Colour scheme for the components, the canvas and the Storybook chrome',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
    surface: {
      description: 'Canvas ground, from the theme’s bg tokens',
      toolbar: {
        title: 'Surface',
        icon: 'contrast',
        items: [
          { value: 'default', title: 'bg.default' },
          { value: 'subtle', title: 'bg.subtle' },
          { value: 'muted', title: 'bg.muted' },
        ],
        dynamicTitle: true,
      },
    },
  },
}

export default preview
