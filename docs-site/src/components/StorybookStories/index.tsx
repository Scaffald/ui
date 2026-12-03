/**
 * Embeds a component's Storybook stories in its docs page (Scaffald/SaaS#959).
 *
 * Storybook is published beside this site at /storybook/. The
 * `scaffald-storybook-index` plugin (docusaurus.config.ts) reads Storybook's
 * index.json at build time; this component finds the stories for the current
 * page by its URL slug (`/docs/components/button` -> `Button`), or by `of`, and shows
 * one in an iframe that follows the site's colour mode. With no Storybook
 * build, or no stories for this component, it renders nothing.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePluginData } from '@docusaurus/useGlobalData';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useIsBrowser from '@docusaurus/useIsBrowser';
import { useSiteColorMode } from '@site/src/hooks/useSiteColorMode';
import { useLocation } from '@docusaurus/router';
import styles from './styles.module.css';

type StoryRef = { id: string; name: string };
type ComponentStories = { title: string; docsId?: string; stories: StoryRef[] };
type IndexData = { components: Record<string, ComponentStories> };

const normalise = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

/** The story that best shows the whole component, in order of preference. */
const PREFERRED = [/^(all )?variants$/i, /^overview$/i, /^showcase$/i, /^playground$/i, /^default$/i];

function pickDefault(stories: StoryRef[]): StoryRef {
  for (const re of PREFERRED) {
    const hit = stories.find((s) => re.test(s.name));
    if (hit) return hit;
  }
  return stories[0];
}

function useComponentStories(of?: string): ComponentStories | null {
  const data = usePluginData('scaffald-storybook-index') as IndexData | undefined;
  // The page slug (`/docs/components/button` -> `button`). Read from the
  // route rather than useDoc(): MDX content is also rendered outside the
  // DocProvider (e.g. during static generation), where useDoc throws.
  const { pathname } = useLocation();
  const slug = pathname.replace(/\/$/, '').split('/').pop() ?? '';
  const key = normalise(of ?? slug);
  const match = data?.components?.[key];
  return match && match.stories.length > 0 ? match : null;
}

export default function StorybookStories({ of, story: initialStory }: { of?: string; story?: string }) {
  const match = useComponentStories(of);
  const isBrowser = useIsBrowser();
  const colorMode = useSiteColorMode();
  const base = useBaseUrl('/storybook/');

  const initial = useMemo(() => {
    if (!match) return null;
    if (initialStory) {
      const named = match.stories.find((s) => normalise(s.name) === normalise(initialStory));
      if (named) return named;
    }
    return pickDefault(match.stories);
  }, [match, initialStory]);

  const [active, setActive] = useState<StoryRef | null>(initial);
  useEffect(() => setActive(initial), [initial]);

  const frameRef = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(240);
  const [loaded, setLoaded] = useState(false);

  // Size the frame to the story (same origin under /storybook/).
  const fit = useCallback(() => {
    const doc = frameRef.current?.contentDocument;
    const root = doc?.getElementById('storybook-root');
    if (!doc || !root) return;
    const h = Math.ceil(root.getBoundingClientRect().height) + 32;
    setHeight(Math.min(Math.max(h, 140), 720));
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const doc = frameRef.current?.contentDocument;
    const root = doc?.getElementById('storybook-root');
    if (!root || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(fit);
    ro.observe(root);
    fit();
    return () => ro.disconnect();
  }, [loaded, fit, active, colorMode]);

  if (!match || !active) return null;

  const src = `${base}iframe.html?id=${encodeURIComponent(active.id)}&viewMode=story&globals=theme:${colorMode}`;
  const openStory = `${base}?path=/story/${active.id}&globals=theme:${colorMode}`;
  const openDocs = match.docsId ? `${base}?path=/docs/${match.docsId}&globals=theme:${colorMode}` : null;
  const name = match.title.split('/').pop();

  return (
    <section className={styles.panel} aria-label={`${name} in Storybook`}>
      <div className={styles.bar}>
        <span className={styles.label}>Storybook</span>
        {match.stories.length > 1 ? (
          <div className={styles.stories} role="tablist" aria-label={`${name} stories`}>
            {match.stories.slice(0, 12).map((s) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={s.id === active.id}
                className={styles.story}
                onClick={() => {
                  setLoaded(false);
                  setActive(s);
                }}
              >
                {s.name}
              </button>
            ))}
          </div>
        ) : (
          <span className={styles.single}>{active.name}</span>
        )}
        <span className={styles.links}>
          {openDocs ? (
            <a href={openDocs} target="_self">
              Props
            </a>
          ) : null}
          <a href={openStory} target="_self">
            Open ↗
          </a>
        </span>
      </div>
      <div className={styles.stage} style={{ height }}>
        {isBrowser ? (
          <iframe
            ref={frameRef}
            key={`${active.id}-${colorMode}`}
            title={`${name}: ${active.name}`}
            src={src}
            loading="lazy"
            className={styles.frame}
            data-loaded={loaded || undefined}
            onLoad={() => {
              setLoaded(true);
              // Storybook renders after load; measure once it has.
              setTimeout(fit, 150);
              setTimeout(fit, 600);
            }}
          />
        ) : null}
      </div>
    </section>
  );
}
