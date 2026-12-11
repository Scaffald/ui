import type { StorybookConfig } from '@storybook/react-webpack5'
import { categorizeTitle } from './categories'

const config: StorybookConfig = {
  stories: [
    // The welcome page and any other hand-written docs pages for the kit.
    './pages/**/*.mdx',
    '../src/stories/**/*.stories.@(js|jsx|ts|tsx|mdx)',
  ],
  // Brand assets (logo, the display face) for the manager and the canvas.
  staticDirs: ['./public'],
  core: {
    disableTelemetry: true,
  },
  // File `Components/<Name>` stories under their category (Actions, Forms, …)
  // at index time, without touching the story files the component lanes own.
  // See ./categories.ts. Ids follow the indexed title, and the preview reads
  // the title from the index, so the two always agree.
  experimental_indexers: async (existing) =>
    (existing ?? []).map((indexer) => ({
      ...indexer,
      createIndex: (fileName, options) =>
        indexer.createIndex(fileName, {
          ...options,
          makeTitle: (userTitle?: string) => categorizeTitle(options.makeTitle(userTitle)),
        }),
    })),
  addons: [
    '@storybook/addon-links',
    '@storybook/addon-essentials',
    '@storybook/addon-interactions',
    '@storybook/addon-a11y',
    '@storybook/addon-viewport',
  ],
  framework: {
    name: '@storybook/react-webpack5',
    options: {},
  },
  typescript: {
    check: false,
    reactDocgen: 'react-docgen-typescript',
    reactDocgenTypescriptOptions: {
      shouldExtractLiteralValuesFromEnum: true,
      propFilter: (prop) => (prop.parent ? !/node_modules/.test(prop.parent.fileName) : true),
    },
  },
  webpackFinal: async (config) => {
    // React Native Web alias support
    config.resolve = config.resolve || {}

    // Prioritize .web.tsx and .web.ts extensions for web builds
    config.resolve.extensions = [
      '.web.tsx',
      '.web.ts',
      '.web.jsx',
      '.web.js',
      '.tsx',
      '.ts',
      '.jsx',
      '.js',
      '.json',
    ]

    config.resolve.alias = {
      ...config.resolve.alias,
      'react-native$': 'react-native-web',
      // Alias react-native-svg to a mock for web to avoid React Native internals
      'react-native-svg': require.resolve('./mocks/react-native-svg.jsx'),
      // No alias for lucide-react-native. It used to point at `lucide-react`,
      // which is not a dependency of this package or of the workspace — so the
      // alias redirected a package that resolves to one that does not, and
      // `storybook build` failed outright on any story importing an icon.
      // lucide-react-native runs under react-native-web like the app does; its
      // react-native-svg dependency is already mocked below.
      // Mock React Native internal modules that don't have web equivalents
      'react-native/Libraries/ReactNative/requireNativeComponent': require.resolve('./mocks/requireNativeComponent.js'),
      'react-native/Libraries/Alert/RCTAlertManager': require.resolve('./mocks/RCTAlertManager.js'),
      'react-native/Libraries/TurboModule/TurboModuleRegistry': require.resolve('./mocks/TurboModuleRegistry.js'),
    }

    // React Native's `__DEV__` global. Metro defines it; webpack does not, so
    // any component that reads it (InputLabel, Tooltip, BarChart, …) threw
    // "__DEV__ is not defined" and its story never rendered. Storybook already
    // registers a DefinePlugin; reuse its class rather than importing webpack,
    // which is not a direct dependency of this package.
    type DefineCtor = new (defs: Record<string, string>) => NonNullable<typeof config.plugins>[number]
    const Define = config.plugins?.find((p) => p?.constructor?.name === 'DefinePlugin')?.constructor as
      | DefineCtor
      | undefined
    if (Define) {
      config.plugins = [...(config.plugins ?? []), new Define({ __DEV__: JSON.stringify(config.mode !== 'production') })]
    }

    // A name imported from a module that does not export it is a build error,
    // not a warning. Stories are not typechecked, so webpack is the only thing
    // that sees `import { useTheme } from '../../theme'` when the barrel has no
    // such export; as a warning it built, and the story threw when opened.
    config.module = config.module ?? {}
    config.module.parser = {
      ...config.module.parser,
      javascript: { ...config.module.parser?.javascript, exportsPresence: 'error' },
    }

    // Ensure TypeScript files are processed by babel-loader
    if (config.module?.rules) {
      const rules = config.module.rules

      // Add babel-loader for React Native .js files (to handle Flow syntax)
      rules.push({
        test: /\.js$/,
        include: /node_modules\/react-native\//,
        use: [
          {
            loader: require.resolve('babel-loader'),
            options: {
              presets: [
                [require.resolve('@babel/preset-env'), { targets: { browsers: ['last 2 versions'] } }],
                [require.resolve('@babel/preset-react'), { runtime: 'automatic' }],
                [require.resolve('@babel/preset-flow'), { allowDeclareFields: true }],
              ],
            },
          },
        ],
      })

      // Find the rule that handles TypeScript files
      const tsRule = rules.find((rule: any) => {
        if (rule && typeof rule === 'object' && rule.test) {
          return rule.test.toString().includes('tsx?')
        }
        return false
      })

      // If no TypeScript rule exists, add one
      if (!tsRule) {
        rules.push({
          test: /\.(ts|tsx)$/,
          exclude: /node_modules\/(?!(@scaffald\/ui))/,
          use: [
            {
              loader: require.resolve('babel-loader'),
              options: {
                presets: [
                  [require.resolve('@babel/preset-env'), { targets: { browsers: ['last 2 versions'] } }],
                  [require.resolve('@babel/preset-react'), { runtime: 'automatic' }],
                  require.resolve('@babel/preset-typescript'),
                ],
              },
            },
          ],
        })
      }

      // Add babel-loader for .storybook mocks with JSX
      rules.push({
        test: /\.(js|jsx)$/,
        include: /\.storybook\/mocks/,
        use: [
          {
            loader: require.resolve('babel-loader'),
            options: {
              presets: [
                [require.resolve('@babel/preset-env'), { targets: { browsers: ['last 2 versions'] } }],
                [require.resolve('@babel/preset-react'), { runtime: 'automatic' }],
              ],
            },
          },
        ],
      })
    }

    return config
  },
}

export default config

