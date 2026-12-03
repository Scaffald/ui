/**
 * Colour token reference, rendered from the shipped tokens
 * (`@scaffald/ui/tokens`) rather than typed into markdown.
 *
 * The page this replaces documented a blue/purple palette the kit never
 * shipped (Scaffald/SaaS#1008). Reading the values at build time means the
 * docs cannot drift from src/tokens/colors.ts again.
 */
import React from 'react';
import { colors } from '@scaffald/ui/tokens';
import styles from './ColorTokens.module.css';

type Mode = 'light' | 'dark';
type SemanticGroup = 'bg' | 'text' | 'border' | 'fg' | 'icon';
type Ramp = 'primary' | 'gray' | 'warning' | 'error' | 'success' | 'info' | 'neutral';

/** What each semantic token is for. Keys missing here render without a note. */
const USAGE: Partial<Record<SemanticGroup, Record<string, string>>> = {
  bg: {
    default: 'The page and app ground',
    subtle: 'Cards, panels, sections set on the ground',
    muted: 'Wells, badges, tooltips, hovered rows',
    emphasis: 'A surface that needs more weight',
    active: 'Pressed or active fill',
    selected: 'Selected row, chip or tab (teal tint)',
    attention: 'Over-SLA row, transparency banner (amber tint)',
    disabled: 'Disabled control fill',
    overlay: 'Scrim behind modals and sheets',
    drawerNavActive: 'Active item in the drawer',
  },
  text: {
    primary: 'Titles and the most important text',
    secondary: 'Body copy',
    tertiary: 'Supporting text, captions, placeholders',
    disabled: 'Disabled labels',
    quaternary: 'Inverse text (on a filled accent)',
    emphasis: 'Links, active nav, the figure in a metric (teal)',
    attention: 'Overdue, over-SLA, stale (amber). Never errors',
  },
  border: {
    default: 'Field and card outlines',
    subtle: 'Hairline dividers',
    muted: 'Quiet separation',
    emphasis: 'An outline that needs weight',
    active: 'Hovered / active field',
    selected: 'Selected card or option',
    focus: 'Focus ring',
    error: 'Invalid field',
    warning: 'Warning outline',
    success: 'Success outline',
    info: 'Informational outline',
    attention: 'The amber rule around an act-on-this item',
    ghost: 'Barely-there outline for glass',
  },
  fg: {
    default: 'Non-text marks: glyphs, rules, chart ink',
    active: 'Active state mark',
    selected: 'Selected state mark',
    attention: 'Act-on-this mark (amber)',
  },
  icon: {
    default: 'Icons beside primary text',
    subtle: 'Icons beside body text',
    muted: 'Decorative / secondary icons',
    active: 'Icon in an active control',
    selected: 'Icon in a selected control',
  },
};

/** Liquid Glass and vibrant-text values are documented on the Glass page. */
const HIDDEN = /^(glass|vibrant|gradient)/;

function Swatch({ value }: { value: string }) {
  return (
    <span className={styles.swatchCell}>
      <span className={styles.chip} style={{ background: value }} aria-hidden />
      <code className={styles.hex}>{value}</code>
    </span>
  );
}

export function SemanticColors({ group }: { group: SemanticGroup }) {
  const light = colors[group].light as Record<string, string>;
  const dark = colors[group].dark as Record<string, string>;
  const keys = Object.keys(light).filter((k) => !HIDDEN.test(k));
  const notes = USAGE[group] ?? {};
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th>Token</th>
          <th>Light</th>
          <th>Dark</th>
          <th>Use for</th>
        </tr>
      </thead>
      <tbody>
        {keys.map((k) => (
          <tr key={k}>
            <td>
              <code>{`colors.${group}[theme].${k}`}</code>
            </td>
            <td>
              <Swatch value={light[k]} />
            </td>
            <td>
              <Swatch value={dark[k]} />
            </td>
            <td className={styles.note}>{notes[k] ?? ''}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Pick black or white text for a label sitting on `hex`. */
function inkOn(hex: string): string {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return '#16110d';
  const n = parseInt(m[1], 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  const L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return L > 0.36 ? '#16110d' : '#ffffff';
}

export function ColorRamp({ name, label }: { name: Ramp; label?: string }) {
  const ramp = colors[name] as Record<string, string>;
  const steps = Object.keys(ramp)
    .filter((k) => /^\d+$/.test(k))
    .sort((a, b) => Number(a) - Number(b));
  return (
    <figure className={styles.ramp}>
      <figcaption className={styles.rampLabel}>
        <code>{`colors.${name}`}</code>
        {label ? <span>{label}</span> : null}
      </figcaption>
      <div className={styles.rampRow}>
        {steps.map((s) => (
          <div key={s} className={styles.step} style={{ background: ramp[s], color: inkOn(ramp[s]) }}>
            <span className={styles.stepName}>{s}</span>
            <span className={styles.stepHex}>{ramp[s]}</span>
          </div>
        ))}
      </div>
    </figure>
  );
}

/** The accent pairing at a glance: teal for interaction, amber for priority. */
export function AccentPair() {
  const cell = (mode: Mode) => (
    <div className={styles.pairCell} style={{ background: colors.bg[mode].default, borderColor: colors.border[mode].default }}>
      <span className={styles.pairMode} style={{ color: colors.text[mode].tertiary }}>
        {mode}
      </span>
      <span style={{ color: colors.text[mode].emphasis, fontWeight: 600 }}>View 12 applicants</span>
      <span style={{ color: colors.text[mode].attention, fontWeight: 600 }}>Overdue by 3 days</span>
    </div>
  );
  return (
    <div className={styles.pair}>
      {cell('light')}
      {cell('dark')}
    </div>
  );
}
