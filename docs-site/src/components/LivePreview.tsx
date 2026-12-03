import React, { type ReactNode, useState } from 'react';
import { LiveProvider, LiveEditor, LiveError, LivePreview as ReactLivePreview } from 'react-live';
import { themes as prismThemes } from 'prism-react-renderer';
import { useSiteColorMode } from '@site/src/hooks/useSiteColorMode';
import * as ScaffaldUI from '@scaffald/ui';
import { colors } from '@scaffald/ui/tokens';
import styles from './LivePreview.module.css';

interface LivePreviewProps {
  code: string;
  noInline?: boolean;
}

/**
 * The live editor's scope is the whole kit. `ThemeProvider` inside an example
 * is replaced with a pass-through: most examples open with
 * `<ThemeProvider initialTheme="light">`, which pinned every preview to light
 * no matter what the page or the toggle said. The preview's own provider
 * (below) is the one that decides.
 */
const PassThroughThemeProvider = ({ children }: { children?: ReactNode }) => <>{children}</>;

const scope = {
  ...ScaffaldUI,
  ThemeProvider: PassThroughThemeProvider,
  React,
};

export default function LivePreview({ code, noInline = false }: LivePreviewProps): React.ReactElement {
  const colorMode = useSiteColorMode();
  // `null` follows the site; a click pins the opposite for this preview only.
  const [override, setOverride] = useState<'light' | 'dark' | null>(null);
  const mode = override ?? colorMode;
  const other = mode === 'dark' ? 'light' : 'dark';

  return (
    <div className={styles.frame}>
      <div className={styles.bar}>
        <span className={styles.label}>Live preview</span>
        <button
          type="button"
          className={styles.toggle}
          onClick={() => setOverride(override ? null : other)}
        >
          {override ? `Follow site (${colorMode})` : `Preview in ${other}`}
        </button>
      </div>
      <LiveProvider
        code={code}
        scope={scope}
        noInline={noInline}
        theme={colorMode === 'dark' ? prismThemes.oneDark : prismThemes.oneLight}
      >
        <div className={styles.stage} style={{ background: colors.bg[mode].default }} data-theme-preview={mode}>
          <ScaffaldUI.ThemeProvider theme={mode} onThemeChange={() => {}}>
            <ReactLivePreview />
          </ScaffaldUI.ThemeProvider>
        </div>
        <LiveError className={styles.error} />
        <div className={styles.editor}>
          <LiveEditor />
        </div>
      </LiveProvider>
    </div>
  );
}
