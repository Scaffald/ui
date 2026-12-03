/**
 * The type scale, rendered from `@scaffald/ui/tokens` so the table cannot
 * drift from src/tokens/typography.ts.
 */
import React from 'react';
import { fontFamily, fontSize, lineHeight } from '@scaffald/ui/tokens';
import styles from './ColorTokens.module.css';

const DISPLAY = "'Scaffald Display', 'Scaffald Display Fallback', Georgia, serif";

const ROWS: Array<{ token: keyof typeof fontSize; role: string; heading?: boolean; kicker?: boolean }> = [
  { token: 'h1', role: 'Page titles', heading: true },
  { token: 'h2', role: 'Section heads', heading: true },
  { token: 'h3', role: 'Sub-sections, card titles', heading: true },
  { token: 'h4', role: 'Small heads', heading: true },
  { token: 'h5', role: 'Body-size head, carried by weight' },
  { token: 'h6', role: 'Uppercase kicker', kicker: true },
  { token: 'lg', role: 'Lead paragraph' },
  { token: 'md', role: 'Body (the base size)' },
  { token: 'sm', role: 'Secondary text, table cells' },
  { token: 'xxs', role: 'Captions, meta' },
];

export function TypeScale() {
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th>Token</th>
          <th>Size / leading</th>
          <th>Specimen</th>
        </tr>
      </thead>
      <tbody>
        {ROWS.map((r) => {
          const size = fontSize[r.token];
          const lh = (lineHeight as Record<string, number>)[r.token];
          return (
            <tr key={r.token}>
              <td>
                <code>{`fontSize.${r.token}`}</code>
                <div className={styles.note}>{r.role}</div>
              </td>
              <td style={{ whiteSpace: 'nowrap' }}>
                {size}px / {lh ?? '—'}px
              </td>
              <td>
                <span
                  style={{
                    fontFamily: r.heading ? DISPLAY : `${fontFamily.body}, sans-serif`,
                    fontSize: size,
                    lineHeight: lh ? `${lh}px` : undefined,
                    fontWeight: r.heading || r.token === 'h5' || r.kicker ? 600 : 400,
                    textTransform: r.kicker ? 'uppercase' : undefined,
                    letterSpacing: r.kicker ? '0.08em' : undefined,
                    color: 'var(--sc-text)',
                  }}
                >
                  {r.kicker ? 'Needs review' : 'Crews ready this week'}
                </span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
