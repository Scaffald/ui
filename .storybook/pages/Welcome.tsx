/**
 * The Storybook welcome page (Introduction.mdx renders this).
 *
 * Every colour comes from the kit's tokens for the active theme, and the
 * specimen in the hero is real components, so the first thing a visitor sees
 * is the kit itself rather than a description of it.
 */
import { linkTo } from '@storybook/addon-links'
import { type MouseEvent, type ReactNode, useEffect, useState } from 'react'
import { Button } from '../../src/components/Button'
import { Chip } from '../../src/components/Chip'
import { Input } from '../../src/components/Input'
import { Toggle } from '../../src/components/Toggle'
import { ThemeProvider } from '../../src/theme'
import { colors } from '../../src/tokens/colors'

type Mode = 'light' | 'dark'

/** The docs container stamps `data-theme` on <html>; follow it. */
function useDocsMode(): Mode {
  const read = (): Mode =>
    typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
  const [mode, setMode] = useState<Mode>(read)
  useEffect(() => {
    const observer = new MutationObserver(() => setMode(read()))
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    setMode(read())
    return () => observer.disconnect()
  }, [])
  return mode
}

const DISPLAY = "'Scaffald Display', 'Scaffald Display Fallback', Georgia, serif"
const MONO = "'Roboto Mono', ui-monospace, SFMono-Regular, Menlo, monospace"

/**
 * Where each card goes: a sidebar title (the component's first story). linkTo
 * navigates the manager; the href is the no-JS / open-in-new-tab fallback.
 */
const CATEGORIES: Array<{ name: string; blurb: string; examples: string[]; kind: string }> = [
  {
    name: 'Foundations',
    blurb: 'Colour, type, spacing, radius, elevation and motion tokens, plus the primitives built on them.',
    examples: ['Tokens', 'Typography', 'Icon', 'Layout'],
    kind: 'Foundations/Tokens/Colors',
  },
  {
    name: 'Actions',
    blurb: 'Everything you press, with hover, pressed, focus, disabled and loading states.',
    examples: ['Button', 'TextLink', 'SocialButton'],
    kind: 'Actions/Button',
  },
  {
    name: 'Forms',
    blurb: 'Fields, pickers and toggles that share one field box, one label and one error voice.',
    examples: ['Input', 'Dropdown', 'Checkbox', 'DatePicker'],
    kind: 'Forms/Input',
  },
  {
    name: 'Surfaces',
    blurb: 'Cards, sheets, modals, popovers and toasts: the layers content sits on.',
    examples: ['Card', 'Modal', 'Sheet', 'Toast'],
    kind: 'Surfaces/Card',
  },
  {
    name: 'Data display',
    blurb: 'Tables, lists, metrics, charts and the small status marks inside them.',
    examples: ['Table', 'List', 'Metric', 'Chip'],
    kind: 'Data display/Table',
  },
  {
    name: 'Navigation',
    blurb: 'Tabs, sidebars, breadcrumbs and steppers that say where you are.',
    examples: ['Tabs', 'Sidebar', 'Breadcrumb'],
    kind: 'Navigation/Tabs',
  },
  {
    name: 'Patterns',
    blurb: 'Composed blocks lifted from the product: screen headers, lanes, settings pages.',
    examples: ['ScreenHeader', 'Lane', 'Settings'],
    kind: 'Patterns/ScreenHeader',
  },
  {
    name: 'Examples',
    blurb: 'Whole flows built only from the kit, to see the pieces working together at phone and desktop widths.',
    examples: ['Registration', 'Trade view', 'Playground'],
    kind: 'Examples/CryptoWallet',
  },
]

function Section({ title, kicker, children, palette }: { title: string; kicker?: string; children: ReactNode; palette: Palette }) {
  return (
    <section style={{ marginTop: 56 }}>
      {kicker ? (
        <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: palette.attention, marginBottom: 8 }}>
          {kicker}
        </div>
      ) : null}
      <h2 style={{ fontFamily: DISPLAY, fontSize: 30, fontWeight: 600, lineHeight: 1.15, margin: '0 0 16px', color: palette.ink, border: 0, padding: 0 }}>
        {title}
      </h2>
      {children}
    </section>
  )
}

type Palette = ReturnType<typeof paletteFor>

/** Navigate the manager to a component; keep modified clicks as real links. */
function go(kind: string) {
  return (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
    event.preventDefault()
    linkTo(kind)()
  }
}

/** Manager URL for a sidebar title, relative to iframe.html so any base path works. */
function hrefFor(kind: string) {
  const id = kind.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  return `./?path=/docs/${id}--docs`
}

function paletteFor(mode: Mode) {
  return {
    ink: colors.text[mode].primary,
    body: colors.text[mode].secondary,
    muted: colors.text[mode].tertiary,
    accent: colors.text[mode].emphasis,
    attention: colors.text[mode].attention,
    ground: colors.bg[mode].default,
    raised: colors.bg[mode].subtle,
    well: colors.bg[mode].muted,
    hairline: mode === 'light' ? colors.border[mode].default : colors.border[mode].subtle,
    selected: colors.bg[mode].selected,
  }
}

function Specimen({ mode }: { mode: Mode }) {
  const [on, setOn] = useState(true)
  const p = paletteFor(mode)
  return (
    <ThemeProvider theme={mode} onThemeChange={() => {}}>
      <div
        style={{
          display: 'grid',
          gap: 20,
          padding: 24,
          borderRadius: 7,
          border: `1px solid ${p.hairline}`,
          background: p.raised,
          minWidth: 0,
        }}
      >
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <Button variant="filled" color="primary">Post a job</Button>
          <Button variant="outline" color="gray">Save draft</Button>
          <Button variant="text" color="primary">Preview</Button>
        </div>
        <Input label="Trade" placeholder="Journeyman electrician" />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <Chip tone="accent" selected>Licensed</Chip>
          <Chip tone="neutral">Tulsa, OK</Chip>
          <Chip tone="attention">Starts Monday</Chip>
        </div>
        <Toggle checked={on} onChange={setOn} label="Notify me about matching crews" />
      </div>
    </ThemeProvider>
  )
}

export function Welcome() {
  const mode = useDocsMode()
  const p = paletteFor(mode)

  const link = { color: p.accent, textDecoration: 'none', fontWeight: 500 } as const

  return (
    <div style={{ color: p.body, fontSize: 15, lineHeight: 1.6, maxWidth: 1000 }}>
      {/* Hero */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 40,
          alignItems: 'center',
          paddingBottom: 40,
          borderBottom: `1px solid ${p.hairline}`,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <img src="./scaffald-logo.svg" width={28} height={28} alt="" />
            <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: p.muted }}>
              @scaffald/ui
            </span>
          </div>
          <h1 style={{ fontFamily: DISPLAY, fontSize: 48, lineHeight: 1.05, fontWeight: 600, letterSpacing: '-0.01em', margin: 0, color: p.ink }}>
            The interface kit behind Scaffald.
          </h1>
          <p style={{ fontSize: 17, lineHeight: 1.55, margin: '20px 0 0', color: p.body, maxWidth: 520 }}>
            React Native components that render the same on iOS, Android and the web. Warm stone grounds, one teal
            accent, a display serif for headings, and every state you would expect from a production kit, in light
            and dark.
          </p>
          <div style={{ display: 'flex', gap: 20, marginTop: 24, flexWrap: 'wrap', fontSize: 14 }}>
            <a style={link} href={hrefFor('Actions/Button')} target="_top" onClick={go('Actions/Button')}>
              Browse components →
            </a>
            <a style={link} href="../docs/intro" target="_top">Read the guides</a>
            <a style={link} href="https://github.com/Scaffald/ui" target="_blank" rel="noreferrer">GitHub</a>
          </div>
        </div>
        <Specimen mode={mode} />
      </div>

      <Section title="Find your way around" palette={p}>
        <p style={{ margin: '0 0 20px', maxWidth: 640 }}>
          The sidebar is grouped by what a component is for. Use the <strong style={{ color: p.ink }}>Theme</strong>{' '}
          switch in the toolbar to flip every story, this page included, between light and dark, and the viewport
          menu to check a layout at 390, 768, 1280 and 1440.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
          {CATEGORIES.map((c) => (
            <a
              key={c.name}
              href={hrefFor(c.kind)}
              target="_top"
              onClick={go(c.kind)}
              style={{
                display: 'block',
                padding: '16px 18px',
                borderRadius: 7,
                border: `1px solid ${p.hairline}`,
                background: p.ground,
                textDecoration: 'none',
                color: p.body,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
                <span style={{ fontSize: 15, fontWeight: 600, color: p.ink }}>{c.name}</span>
                <span aria-hidden style={{ color: p.accent }}>→</span>
              </div>
              <div style={{ fontSize: 13.5, lineHeight: 1.5, marginTop: 6, color: p.body }}>{c.blurb}</div>
              <div style={{ fontFamily: MONO, fontSize: 11.5, marginTop: 10, color: p.muted }}>{c.examples.join(' · ')}</div>
            </a>
          ))}
        </div>
      </Section>

      <Section title="Two accents, each with a job" palette={p}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
          <div style={{ borderLeft: `2px solid ${colors.border[mode].focus}`, paddingLeft: 16 }}>
            <div style={{ fontWeight: 600, color: p.ink }}>Teal is interaction</div>
            <p style={{ margin: '6px 0 0', fontSize: 14 }}>
              Links, selected and active states, focus rings, the brand. If you can press it or it is chosen, it is
              teal.
            </p>
          </div>
          <div style={{ borderLeft: `2px solid ${colors.border[mode].attention}`, paddingLeft: 16 }}>
            <div style={{ fontWeight: 600, color: p.ink }}>Amber is priority</div>
            <p style={{ margin: '6px 0 0', fontSize: 14 }}>
              Caution and act-on-this: overdue, over-SLA, stale, the screen kicker. Never an error, and never a
              second interactive colour.
            </p>
          </div>
        </div>
      </Section>

      <Section title="Install" palette={p}>
        <pre
          style={{
            margin: 0,
            padding: '14px 16px',
            borderRadius: 7,
            background: p.well,
            color: p.ink,
            fontFamily: MONO,
            fontSize: 13,
            lineHeight: 1.7,
            overflowX: 'auto',
            border: `1px solid ${p.hairline}`,
          }}
        >
          {`pnpm add @scaffald/ui react-native-svg

import { ThemeProvider, Button } from '@scaffald/ui'
import { colors } from '@scaffald/ui/tokens'`}
        </pre>
        <p style={{ margin: '14px 0 0', fontSize: 14 }}>
          Read colours as <code style={{ fontFamily: MONO, fontSize: 13 }}>colors.bg[theme].default</code>, never a
          fixed light value, and space on the token scale. The{' '}
          <a style={link} href="../docs/guide/theming" target="_top">
            theming guide
          </a>{' '}
          has the rest.
        </p>
      </Section>
    </div>
  )
}
