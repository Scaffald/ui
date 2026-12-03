/**
 * Components available in every MDX page without an import.
 *
 * `<StorybookStories />` embeds the page's component from the published
 * Storybook (ui.scaffald.com/storybook/), matched by the doc id.
 */
import MDXComponents from '@theme-original/MDXComponents';
import StorybookStories from '@site/src/components/StorybookStories';

export default {
  ...MDXComponents,
  StorybookStories,
};
