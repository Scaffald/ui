import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import fs from 'fs';
import path from 'path';
import webpack from 'webpack';

/** Docs site: deploy workflow runs on push to main when docs-site/ or src/ change. */
const config: Config = {
  title: 'Scaffald UI',
  tagline: 'React Native components for iOS, Android and the web, with the finish of a product.',
  favicon: 'img/scaffald-logo.svg',

  future: {
    v4: true,
  },

  url: 'https://ui.scaffald.com',
  baseUrl: '/',

  organizationName: 'Scaffald',
  projectName: 'ui',

  // Docusaurus' own default, restored. At 'warn' the four broken links fixed
  // alongside this change sat in the published docs indefinitely — and once the
  // build started failing for unrelated reasons (#377) nobody saw the warning
  // at all. The site is now link-clean, so 'throw' costs nothing and means the
  // next stale link fails pre-push instead of shipping.
  onBrokenLinks: 'throw',

  markdown: {
    parseFrontMatter: undefined,
    hooks: {
      // Moved out of the top level: the old siteConfig.onBrokenMarkdownLinks
      // is deprecated and goes away in Docusaurus v4.
      onBrokenMarkdownLinks: 'warn',
    },
  },

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          editUrl: 'https://github.com/Scaffald/ui/tree/main/docs-site/',
          routeBasePath: 'docs',
        },
        blog: false, // Disable blog for component library docs
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  plugins: [
    // Storybook is published at /storybook/ beside this site (Scaffald/SaaS#959).
    // At build time this reads Storybook's index.json, so a component page can
    // embed its own stories; with no Storybook build present the map is empty
    // and the pages simply render without the embed.
    function storybookIndexPlugin() {
      return {
        name: 'scaffald-storybook-index',
        async loadContent() {
          const candidates = [
            process.env.STORYBOOK_INDEX,
            path.resolve(__dirname, 'static/storybook/index.json'),
            path.resolve(__dirname, '../storybook-static/index.json'),
          ].filter(Boolean) as string[];
          for (const file of candidates) {
            if (fs.existsSync(file)) {
              return JSON.parse(fs.readFileSync(file, 'utf8'));
            }
          }
          return null;
        },
        async contentLoaded({ content, actions }) {
          type Entry = { id: string; title: string; name: string; type: 'story' | 'docs' };
          const entries: Entry[] = content ? Object.values((content as { entries: Record<string, Entry> }).entries) : [];
          // Group by component: key = the title's last segment, normalised
          // the way doc ids are ("SaaSSectionHeader" ~ "saa-ssection-header").
          const components: Record<string, { title: string; docsId?: string; stories: Array<{ id: string; name: string }> }> = {};
          for (const e of entries) {
            const leaf = e.title.split('/').pop() ?? e.title;
            const key = leaf.toLowerCase().replace(/[^a-z0-9]/g, '');
            const c = (components[key] ??= { title: e.title, stories: [] });
            if (e.title !== c.title) continue; // a later file with the same leaf; first one wins
            if (e.type === 'docs') c.docsId = e.id;
            else c.stories.push({ id: e.id, name: e.name });
          }
          actions.setGlobalData({ components });
        },
      };
    },
    function reactNativeWebPlugin() {
      const mockDir = path.resolve(__dirname, '../.storybook/mocks');
      return {
        name: 'react-native-web-docusaurus-plugin',
        configureWebpack() {
          return {
            resolve: {
              extensions: [
                '.web.tsx', '.web.ts', '.web.jsx', '.web.js',
                '.tsx', '.ts', '.jsx', '.js', '.json',
              ],
              alias: {
                'react-native/Libraries/Utilities/codegenNativeComponent': path.join(mockDir, 'codegenNativeComponent.js'),
                'react-native/Libraries/ReactNative/requireNativeComponent': path.join(mockDir, 'requireNativeComponent.js'),
                'react-native/Libraries/Alert/RCTAlertManager': path.join(mockDir, 'RCTAlertManager.js'),
                'react-native/Libraries/TurboModule/TurboModuleRegistry': path.join(mockDir, 'TurboModuleRegistry.js'),
                'react-native': 'react-native-web',
                'react-native-svg': path.join(mockDir, 'react-native-svg.jsx'),
                // No alias for lucide-react-native: #31 removed lucide-react from the
                // package, and #32 declared lucide-react-native here, so it resolves
                // as itself and renders through the react-native-svg mock above. An
                // alias to a package nothing declares built fine from a warm webpack
                // cache and failed on every clean install (Scaffald/SaaS#794 CI).
              },
            },
            module: {
              rules: [
                {
                  test: /\.m?js$/,
                  include: /node_modules\/@react-native-async-storage/,
                  resolve: { fullySpecified: false },
                },
                {
                  test: /\.(js|jsx|ts|tsx)$/,
                  include: /node_modules\/(react-native-web|@scaffald\/ui)/,
                  use: {
                    loader: 'babel-loader',
                    options: {
                      presets: ['@babel/preset-env', '@babel/preset-react', '@babel/preset-typescript'],
                    },
                  },
                },
              ],
            },
            plugins: [
              // React Native's `__DEV__` global (Metro defines it, webpack does
              // not); components such as InputLabel read it and threw without it.
              new webpack.DefinePlugin({ __DEV__: JSON.stringify(process.env.NODE_ENV !== 'production') }),
              // Force replacement of react-native codegen file so server bundle never parses Flow
              new webpack.NormalModuleReplacementPlugin(
                /[/\\]react-native[/\\]Libraries[/\\]Utilities[/\\]codegenNativeComponent\.js$/,
                path.join(mockDir, 'codegenNativeComponent.js'),
              ),
            ],
          } as unknown as Record<string, unknown>;
        },
      };
    },
  ],

  themeConfig: {
    image: 'img/scaffald-ui-social-card.png',
    metadata: [{ name: 'theme-color', content: '#16110d', media: '(prefers-color-scheme: dark)' }],
    colorMode: {
      defaultMode: 'light',
      disableSwitch: false,
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: 'Scaffald UI',
      logo: {
        alt: 'Scaffald UI Logo',
        src: 'img/scaffald-logo.svg',
        width: 18,
        height: 18,
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'docsSidebar',
          position: 'left',
          label: 'Docs',
        },
        {
          type: 'docSidebar',
          sidebarId: 'componentsSidebar',
          position: 'left',
          label: 'Components',
        },
        {
          href: 'https://github.com/Scaffald/ui',
          label: 'GitHub',
          position: 'right',
        },
        {
          href: 'https://www.npmjs.com/package/@scaffald/ui',
          label: 'npm',
          position: 'right',
        },
        {
          // `pathname://` leaves the router (Storybook is a separate static
          // app under /storybook/) and skips the broken-link check, which
          // cannot see files the deploy copies in after the docs build.
          href: 'pathname:///storybook/',
          label: 'Storybook',
          position: 'right',
          target: '_self',
          className: 'navbar-storybook',
        },
      ],
    },
    footer: {
      style: 'light',
      links: [
        {
          title: 'Docs',
          items: [
            {
              label: 'Getting Started',
              to: '/docs/intro',
            },
            {
              label: 'Installation',
              to: '/docs/guide/installation',
            },
            {
              label: 'Components',
              to: '/docs/components/overview',
            },
            {
              label: 'Storybook',
              href: 'pathname:///storybook/',
            },
          ],
        },
        {
          title: 'Resources',
          items: [
            {
              label: 'GitHub',
              href: 'https://github.com/Scaffald/ui',
            },
            {
              label: 'npm Package',
              href: 'https://www.npmjs.com/package/@scaffald/ui',
            },
            {
              label: 'Scaffald SDK',
              href: 'https://scaffald.github.io/sdk/',
            },
          ],
        },
        {
          title: 'More',
          items: [
            {
              label: 'Report an Issue',
              href: 'https://github.com/Scaffald/ui/issues',
            },
            {
              label: 'Contribute',
              href: 'https://github.com/Scaffald/ui/blob/main/CONTRIBUTING.md',
            },
          ],
        },
      ],
      copyright: `© ${new Date().getFullYear()} Scaffald. MIT licensed.`,
    },
    prism: {
      theme: prismThemes.oneLight,
      darkTheme: prismThemes.oneDark,
      additionalLanguages: ['bash', 'typescript', 'tsx', 'jsx'],
    },
    algolia: undefined, // Can be added later for search
  } satisfies Preset.ThemeConfig,
};

export default config;
