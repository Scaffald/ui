# ui.scaffald.com

The documentation site for `@scaffald/ui`, built with Docusaurus. Storybook is
published beside it at `/storybook/`.

```bash
# from the package root
pnpm build                       # the kit's dist, which the docs import
pnpm build-storybook             # storybook-static/
cp -R storybook-static docs-site/static/storybook   # optional: serve both together
pnpm docs:build                  # docs-site/build/ (includes /storybook/ if copied)
```

- Component pages embed their Storybook stories with `<StorybookStories />`
  (available in every MDX file). The `scaffald-storybook-index` plugin in
  `docusaurus.config.ts` reads Storybook's `index.json` at build time; with no
  Storybook build present, the embed renders nothing.
- Token pages (`docs/tokens/colors.mdx`, `typography.mdx`) render from
  `@scaffald/ui/tokens`, so they cannot drift from `src/tokens`.
- The deploy is `.github/workflows/deploy-docs.yml` (GitHub Pages).
