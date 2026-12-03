import { useEffect, useState } from 'react';

export type SiteColorMode = 'light' | 'dark';

/**
 * The site's colour mode, read from the `data-theme` Docusaurus stamps on
 * <html>. Deliberately not `useColorMode()` from @docusaurus/theme-common:
 * that package is not a direct dependency here, and under pnpm the copy this
 * site resolves is not the one the theme's provider lives in, so the hook
 * threw "called outside the <ColorModeProvider>" during static generation.
 * Server render is light; the client corrects on mount.
 */
export function useSiteColorMode(): SiteColorMode {
  const [mode, setMode] = useState<SiteColorMode>('light');
  useEffect(() => {
    const root = document.documentElement;
    const read = () => setMode(root.dataset.theme === 'dark' ? 'dark' : 'light');
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);
  return mode;
}
