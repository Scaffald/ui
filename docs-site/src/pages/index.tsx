/**
 * ui.scaffald.com — the landing page.
 *
 * It sells the kit by showing it: the hero specimen and the light/dark pair
 * are real @scaffald/ui components, themed from the site's colour mode, and
 * the token strips are read from the shipped tokens.
 */
import React, { type ReactNode, useState } from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { useSiteColorMode } from '@site/src/hooks/useSiteColorMode';
import { Avatar, Button, Checkbox, Chip, Input, ProgressBar, ThemeProvider, Toggle } from '@scaffald/ui';
import { colors, fontScale, spacing } from '@scaffald/ui/tokens';
import styles from './index.module.css';

type Mode = 'light' | 'dark';

const INSTALL = 'pnpm add @scaffald/ui';

function CopyInstall() {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className={styles.install}
      onClick={() => {
        void navigator.clipboard?.writeText(INSTALL).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        });
      }}
      aria-label={`Copy install command: ${INSTALL}`}
    >
      <span className={styles.installPrompt} aria-hidden>
        $
      </span>
      <code>{INSTALL}</code>
      <span className={styles.installHint} aria-live="polite">
        {copied ? 'Copied' : 'Copy'}
      </span>
    </button>
  );
}

/** A slice of product UI, built only from the kit. */
function HeroSpecimen({ mode }: { mode: Mode }) {
  const [invited, setInvited] = useState(false);
  return (
    <ThemeProvider theme={mode} onThemeChange={() => {}}>
      <div className={styles.specimen} role="figure" aria-label="Example: a crew member card built from Scaffald UI">
        <div className={styles.specimenHead}>
          <Avatar initials="MR" size={48} color="primary" />
          <div className={styles.specimenWho}>
            <div className={styles.specimenName}>Marcus Rivera</div>
            <div className={styles.specimenMeta}>Journeyman electrician · Tulsa, OK</div>
          </div>
          <Chip tone="attention" size="sm">
            Starts Monday
          </Chip>
        </div>
        <div className={styles.specimenChips}>
          <Chip tone="accent" size="sm" selected>
            Licensed
          </Chip>
          <Chip tone="neutral" size="sm">
            OSHA 30
          </Chip>
          <Chip tone="neutral" size="sm">
            8 yrs
          </Chip>
        </div>
        <div className={styles.specimenProgress}>
          <div className={styles.specimenProgressLabel}>
            <span>Profile</span>
            <span>72%</span>
          </div>
          <ProgressBar value={72} showIndicator={false} />
        </div>
        <div className={styles.specimenActions}>
          <Button variant="filled" color="primary" loading={invited} onPress={() => setInvited((v) => !v)}>
            Invite to crew
          </Button>
          <Button variant="outline" color="gray">
            Message
          </Button>
        </div>
      </div>
    </ThemeProvider>
  );
}

function StatesPanel({ mode }: { mode: Mode }) {
  const [agree, setAgree] = useState(true);
  const [notify, setNotify] = useState(true);
  return (
    <ThemeProvider theme={mode} onThemeChange={() => {}}>
      <div className={styles.statesPanel} style={{ background: colors.bg[mode].default, color: colors.text[mode].secondary }}>
        <div className={styles.statesMode} style={{ color: colors.text[mode].tertiary }}>
          {mode}
        </div>
        <div className={styles.statesRow}>
          <Button variant="filled" color="primary">
            Save
          </Button>
          <Button variant="outline" color="gray">
            Cancel
          </Button>
          <Button variant="filled" color="primary" loading>
            Saving
          </Button>
          <Button variant="filled" color="primary" disabled>
            Disabled
          </Button>
        </div>
        <Input label="Email" value="marcus@" error errorMessage="Enter a full email address" onChangeText={() => {}} />
        <div className={styles.statesRow}>
          <Checkbox checked={agree} onChange={setAgree} label="Share my certifications" />
        </div>
        <Toggle checked={notify} onChange={setNotify} label="Notify me about matching crews" />
      </div>
    </ThemeProvider>
  );
}

const CATEGORIES: Array<{ name: string; blurb: string; items: string; story: string }> = [
  { name: 'Actions', blurb: 'Buttons, links and toolbar actions with every state.', items: 'Button · TextLink · SocialButton', story: 'actions-button--docs' },
  { name: 'Forms', blurb: 'One field box, one label, one error voice.', items: 'Input · Dropdown · Checkbox · DatePicker', story: 'forms-input--docs' },
  { name: 'Surfaces', blurb: 'The layers content sits on.', items: 'Card · Modal · Sheet · Toast', story: 'surfaces-card--docs' },
  { name: 'Data display', blurb: 'Dense, scannable, honest.', items: 'Table · List · Metric · Chart', story: 'data-display-table--docs' },
  { name: 'Navigation', blurb: 'Always say where you are.', items: 'Tabs · Sidebar · Breadcrumb · Stepper', story: 'navigation-tabs--docs' },
  { name: 'Patterns', blurb: 'Composed blocks lifted from the product.', items: 'ScreenHeader · Lane · Settings', story: 'patterns-screenheader--docs' },
];

function Section({ kicker, title, lead, children, id }: { kicker: string; title: string; lead?: ReactNode; children: ReactNode; id?: string }) {
  return (
    <section className={styles.section} id={id}>
      <div className="container">
        <div className={styles.sectionHead}>
          <div className={styles.kicker}>{kicker}</div>
          <h2 className={styles.sectionTitle}>{title}</h2>
          {lead ? <p className={styles.sectionLead}>{lead}</p> : null}
        </div>
        {children}
      </div>
    </section>
  );
}

function Ramp({ name }: { name: 'primary' | 'gray' | 'warning' }) {
  const ramp = colors[name] as Record<string, string>;
  const steps = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900'];
  return (
    <div className={styles.ramp}>
      {steps.map((s) => (
        <span key={s} style={{ background: ramp[s] }} title={`colors.${name}[${s}] ${ramp[s]}`} />
      ))}
    </div>
  );
}

export default function Home(): ReactNode {
  return (
    <Layout
      title="React Native components with the finish of a product"
      description="Scaffald UI: React Native components for iOS, Android and the web. Token-driven, light and dark, every interaction state."
    >
      <HomeContent />
    </Layout>
  );
}

function HomeContent() {
  const colorMode = useSiteColorMode();
  const storybook = useBaseUrl('/storybook/');
  const scale = [fontScale.display, fontScale.step6, fontScale.step5, fontScale.step4, fontScale.step3, fontScale.step2, fontScale.step1];
  const rhythm = [4, 8, 12, 16, 24, 32, 48, 64] as const;

  return (
    <main>
      <header className={styles.hero}>
        <div className={`container ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <div className={styles.kicker}>@scaffald/ui · React Native + Web</div>
            <h1 className={styles.heroTitle}>Components with the finish of a product.</h1>
            <p className={styles.heroLead}>
              The kit behind Scaffald, for iOS, Android and the web from one codebase. Warm stone grounds, a single teal
              accent, a display serif for headings, and every state a real screen needs, in light and dark.
            </p>
            <div className={styles.heroActions}>
              <Link className="button button--primary button--lg" to="/docs/intro">
                Get started
              </Link>
              <a className="button button--secondary button--lg" href={storybook}>
                Browse Storybook
              </a>
            </div>
            <CopyInstall />
          </div>
          <div className={styles.heroStage}>
            <HeroSpecimen mode={colorMode} />
          </div>
        </div>
      </header>

      <Section
        kicker="The kit"
        title="Everything a screen is made of"
        lead="Grouped by what each piece is for. Every component has live stories, a props table and both themes in Storybook."
      >
        <div className={styles.categories}>
          {CATEGORIES.map((c) => (
            <a key={c.name} className={styles.category} href={`${storybook}?path=/docs/${c.story}`}>
              <span className={styles.categoryName}>
                {c.name}
                <span aria-hidden className={styles.arrow}>
                  →
                </span>
              </span>
              <span className={styles.categoryBlurb}>{c.blurb}</span>
              <span className={styles.categoryItems}>{c.items}</span>
            </a>
          ))}
        </div>
      </Section>

      <Section
        kicker="Light and dark"
        title="One set of tokens, two themes, no branches"
        lead={
          <>
            Components read <code>colors.bg[theme]</code> and <code>colors.text[theme]</code>, so dark mode is not a
            second stylesheet. These are the same components, rendered twice.
          </>
        }
      >
        <div className={styles.states}>
          <StatesPanel mode="light" />
          <StatesPanel mode="dark" />
        </div>
      </Section>

      <Section
        kicker="Foundations"
        title="Tokens, not guesses"
        lead="A short scale for every decision, so spacing has a rhythm and colour has a job."
      >
        <div className={styles.foundations}>
          <div className={styles.foundation}>
            <h3>Colour</h3>
            <p>Teal is interaction. Amber is priority. Stone is everything else.</p>
            <Ramp name="primary" />
            <Ramp name="warning" />
            <Ramp name="gray" />
            <Link to="/docs/tokens/colors">Colour tokens →</Link>
          </div>
          <div className={styles.foundation}>
            <h3>Type</h3>
            <p>Six steps and a display size. Headings in a serif on the web, Roboto for reading.</p>
            <div className={styles.typeScale}>
              {scale.map((s, i) => (
                <span
                  key={s}
                  style={{ fontSize: Math.min(s, 30), fontFamily: i < 4 ? 'var(--sc-font-display)' : undefined }}
                >
                  {s}
                </span>
              ))}
            </div>
            <Link to="/docs/tokens/typography">Type scale →</Link>
          </div>
          <div className={styles.foundation}>
            <h3>Space</h3>
            <p>A 4px base with named steps. Only valid indices compile.</p>
            <div className={styles.rhythm}>
              {rhythm.map((s) => (
                <span key={s} className={styles.rhythmStep}>
                  <span className={styles.rhythmBar} style={{ width: spacing[s] }} />
                  <code>{s}</code>
                </span>
              ))}
            </div>
            <Link to="/docs/tokens/spacing">Spacing →</Link>
          </div>
        </div>
      </Section>

      <section className={styles.cta}>
        <div className="container">
          <div className={styles.ctaInner}>
            <div>
              <h2 className={styles.sectionTitle}>Every component, every state</h2>
              <p className={styles.sectionLead}>
                Storybook has each component's variants, sizes and states, a props table, and a theme switch that flips
                everything. Check a layout at 390, 768 and 1440 from the toolbar.
              </p>
            </div>
            <div className={styles.heroActions}>
              <a className="button button--primary button--lg" href={storybook}>
                Open Storybook
              </a>
              <Link className="button button--secondary button--lg" to="/docs/components/overview">
                Component docs
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
